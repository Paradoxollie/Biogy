// Mesure les corps JSON en octets, sans en-têtes HTTP ni compression.
// Aucune URL configurable. Toutes les requêtes visent la base éphémère locale.
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { startFixture } = require('./dev-test-server');
const { applyProgress, catalog } = require('../learning/progress.mjs');

function sample() {
  const records = {};
  for (const [key, spec] of Object.entries(catalog)) {
    if (key.startsWith('course:') || key.startsWith('guide:')) {
      records[key] = applyProgress(null, { key, index: 0, checked: true });
    } else if (key.startsWith('quiz:')) {
      const answers = [...spec.expected];
      answers[0] = (answers[0] + 1) % spec.options[0];
      records[key] = applyProgress(null, { key, attempt: randomUUID(), answers });
    }
  }
  return records;
}

async function measure() {
  const { site, stop } = await startFixture();
  try {
    const User = require('../models/User');
    const generateToken = require('../utils/generateToken');
    const teacher = await User.findOne({ role: 'admin' });
    const first = await User.findOne({ role: 'student' });
    const getToken = u => generateToken(u._id, u.role);
    const request = async (token, path, data) => {
      const response = await fetch(site + '/api/progress/' + path, {
        method: data ? 'POST' : 'GET',
        headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      assert.equal(response.status, 200);
      const text = await response.text();
      return { result: JSON.parse(text), bytes: Buffer.byteLength(text) };
    };
    const records = sample();
    await User.updateOne({ _id: first._id }, { studyRecords: records, studyRevision: 1 });
    const students = [first, ...await User.create(Array.from({ length: 31 }, (_, i) => ({
      role: 'student', username: 'Exemple-' + (i + 1), password: randomUUID(),
      studyRecords: sample(), studyRevision: 1,
    })))];
    const admin = getToken(teacher);
    const initial = await request(admin, 'class');
    assert.equal(initial.result.students.length, 32);
    const revisions = Object.fromEntries(initial.result.students.map(s => [s._id, s.revision]));
    const refresh = () => request(admin, 'class?since=' + initial.result.version, { revisions });
    const same = await refresh();
    assert.equal(same.result.unchanged, true);
    const send = (student, index) => request(getToken(student), 'me', {
      revision: 1, events: [{ key: 'guide:s1-enzymes-voies', index, checked: true }],
    });
    const full = await request(getToken(first), 'me');
    const update = await send(first, 1);
    assert.deepEqual(update.result.updates['guide:s1-enzymes-voies'].marked, [0,1]);
    const one = await refresh();
    assert.equal(one.result.students.filter(s => !s.retained).length, 1);
    const writes = await Promise.all(students.slice(1).map(s => send(s, 1)));
    assert(writes.every(w => w.result.revision === 2));
    const all = await refresh();
    assert(all.result.students.every(s => s.records['guide:s1-enzymes-voies'].marked.length === 2));
    console.log(JSON.stringify({
      students: students.length, rowsPerStudent: Object.keys(records).length,
      pupilFullBytes: full.bytes, pupilOneUpdateBytes: update.bytes,
      classFullBytes: initial.bytes, classNoChangeBytes: same.bytes,
      classOnePupilChangedBytes: one.bytes, classEveryoneChangedBytes: all.bytes,
    }, null, 2));
  } finally { await stop(); }
}
measure().catch(error => { console.error(error); process.exitCode = 1; });
