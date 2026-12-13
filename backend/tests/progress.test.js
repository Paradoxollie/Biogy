process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = require('node:crypto').randomBytes(32).toString('hex');
const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const User = require('../models/User');
const LabSubmission = require('../models/LabSubmission');
const generateToken = require('../utils/generateToken');
const app = require('../app');
const catalog = require('../learning/catalog.json');

let server, first, second, teacher;
const auth = (user) => ({ Authorization: 'Bearer ' + user.token });
const get = (user, path = 'me') => request(app).get('/api/progress/' + path).set(auth(user));
const record = (user, ...events) => request(app).post('/api/progress/me').set(auth(user)).send({ events });
const key = 'quiz:s1-enzymes-voies';
const answers = catalog[key].expected;
const attempt = 'round-001-test';

test.before(async () => {
  server = await MongoMemoryServer.create();
  process.env.MONGO_URI = server.getUri();
  await require('../config/db')();
  const admin = await User.create({ username: 'Enseignante', password: 'mot-de-passe-test', role: 'admin' });
  teacher = { token: generateToken(admin._id, 'admin') };
  first = (await request(app).post('/api/auth/join').send({ username: 'Orbite', role: 'admin' }).expect(201)).body;
  second = (await request(app).post('/api/auth/join').send({ username: 'Corail' }).expect(201)).body;
});
test.after(async () => { await mongoose.disconnect(); await server?.stop(); });

test('one-field signup issues a private return code, old login remains compatible', async () => {
  assert.equal(first.role, 'student');
  assert.match(first.accessCode, /^[A-Z2-9]{4}(-[A-Z2-9]{4}){2}$/);
  const { username, accessCode } = first;
  await request(app).post('/api/auth/join').send({ username: '  Orbite ' }).expect(409);
  await request(app).post('/api/auth/login').send({ username }).expect(400);
  const login = await request(app).post('/api/auth/login')
    .send({ username, password: accessCode.toLowerCase().replaceAll('-', '') }).expect(200);
  assert.equal(login.body._id, first._id);
  assert.equal(login.body.accessCode, undefined);
  assert.equal((await User.findById(first._id).select('+password')).password.includes(accessCode), false);
});

test('server marks completed attempts, supports resumption, duplicate delivery and improvement', async () => {
  const partlyWrong = [(answers[0] + 1) % catalog[key].options[0], ...answers.slice(1)];
  const start = { key, attempt, answers: partlyWrong.slice(0, 1) };
  await record(first, start).expect(200);
  const unfinished = (await get(first).expect(200)).body.records[key];
  assert.equal(unfinished.pending.count, 1);
  assert.equal(unfinished.attempts, undefined);
  const summary = (await get(teacher, 'class').expect(200)).body.students.find((s) => s._id === first._id);
  assert.deepEqual(summary.records[key].pending, { count: 1 });
  assert.equal(summary.records[key].wrongOptions, undefined);
  const complete = { key, attempt, answers: partlyWrong, best: 999, user: second._id };
  await record(first, complete).expect(200);
  await record(first, complete, start).expect(200);
  const completed = (await get(teacher, 'class').expect(200)).body.students.find((s) => s._id === first._id);
  assert.deepEqual(completed.records[key].wrongOptions, { 0: partlyWrong[0] });
  assert.deepEqual(Object.keys(completed.records[key].history[0]).sort(), ['at', 'score']);
  const after = (await record(first, { key, answers, attempt: 'round-002-test' }).expect(200)).body.records[key];
  assert.equal(after.attempts, 2);
  assert.equal(after.first, answers.length - 1);
  assert.equal(after.best, answers.length);
  assert.equal(after.last, answers.length);
  assert.deepEqual(after.history.map((v) => v.score), [answers.length - 1, answers.length]);
  assert.equal(after.pending, undefined);
  assert.equal(after.wrongOptions, undefined);
  assert.deepEqual((await get(second)).body.records, {});
});

test('the record belongs only to the token holder and is absent from public profiles', async () => {
  await request(app).get('/api/progress/class').expect(401);
  await request(app).get('/api/progress/me').expect(401);
  await get(first, 'class').expect(403);
  const path = '/api/progress/class/' + first._id;
  await request(app).put(path).set(auth(first)).send({ group: '1STL' }).expect(403);
  await request(app).put(path).set(auth(teacher)).send({ group: ' T STL B ' }).expect(200);
  const me = await get(first).expect(200);
  assert.match(me.headers['cache-control'], /no-store/);
  assert.equal(me.body.group, 'T STL B');
  const profile = await User.findById(first._id).lean();
  for (const field of ['studyRecords', 'studyGroup', 'studyRevision', 'usesAccessCode', 'password']) assert.equal(profile[field], undefined);
});

test('concurrent changes are merged and invalid batches do not partially overwrite the record', async () => {
  const course = 'course:s1-enzymes-voies';
  const mark = (index) => ({ key: course, index, checked: true });
  await Promise.all([0, 1, 2].map((index) => record(second, mark(index)).expect(200)));
  assert.deepEqual((await get(second)).body.records[course].marked, [0, 1, 2]);
  for (const event of [null, {}, { key: 'unknown' }, { key: '__proto__' }, mark(-1), mark(157),
    { key, answers: [999], attempt }, { key, answers: ['texte libre'], attempt }, { key, answers: [], attempt }]) {
    await record(second, { ...mark(0), checked: false }, event).expect(400);
  }
  assert.deepEqual((await get(second)).body.records[course].marked, [0, 1, 2]);
});

test('summaries include confirmed lab submissions without identity of the reviewer, answers or feedback', async () => {
  await LabSubmission.create({
    user: first._id, usernameSnapshot: first.username, activityId: 'exemple', activityTitle: 'Exemple',
    submissionHtml: 'réponse confidentielle', review: { status: 'reviewed', feedback: 'remarque confidentielle' },
  });
  const list = (await get(teacher, 'class').expect(200)).body.students;
  const pupil = list.find((student) => student._id === first._id);
  assert.equal(pupil.submissions[0].review.status, 'reviewed');
  assert.doesNotMatch(JSON.stringify(list), /confidentielle|password|tokenVersion|accessCode/);
  assert.deepEqual((await get(second)).body.submissions, []);
});

test('retries are linked to the last completed quiz and never inflate marks', async () => {
  const pupil = (await request(app).post('/api/auth/join').send({ username: 'Cobalt' }).expect(201)).body;
  const wrong = answers.map((v, i) => (v + 1) % catalog[key].options[i]);
  await record(pupil, { key, answers: wrong, attempt }).expect(200);
  const retry = (index, value) => ({ key, round: attempt, index, value });
  const result = await record(pupil, retry(0, wrong[0]), retry(1, answers[1]), retry(1, answers[1])).expect(200);
  const quiz = result.body.records[key];
  assert.deepEqual(quiz.corrected, [1]);
  assert.deepEqual(quiz.practiced, [0, 1]);
  assert.equal(quiz.attempts, 1);
  assert.equal(quiz.last, 0);
  assert.equal(quiz.best, 0);
  await record(pupil, retry(answers.length, 0)).expect(400);
  const next = await record(pupil, { key, answers, attempt: 'a-new-full-round' }, retry(0, answers[0])).expect(200);
  const latest = next.body.records[key];
  assert.equal(latest.attempts, 2);
  assert.deepEqual(latest.firstMissed, answers.map((_, i) => i));
  assert.deepEqual(latest.missed, []);
  assert.equal(latest.corrected, undefined);
  assert.equal(latest.first, 0);
  assert.equal(latest.last, answers.length);
  assert.equal(latest.best, answers.length);
});

test('self reports, written answers and card ratings only retain their indices', async () => {
  const id = 's2-immunite';
  const event = (kind, checked = true) => ({ key: kind + ':' + id, index: 1, checked, text: 'brouillon privé' });
  await record(second, event('self'), event('guide'), event('cards', false)).expect(200);
  const { records } = (await get(second)).body;
  assert.deepEqual(records['self:' + id].marked, [1]);
  assert.deepEqual(records['guide:' + id].marked, [1]);
  assert.deepEqual(records['cards:' + id].seen, [1]);
  assert.deepEqual(records['cards:' + id].marked, []);
  assert.doesNotMatch(JSON.stringify(records), /brouillon privé/);
  const changed = await record(second, event('self', false), event('cards')).expect(200);
  assert.deepEqual(changed.body.records['self:' + id].marked, []);
  assert.deepEqual(changed.body.records['cards:' + id].marked, [1]);
  await record(second, { key: 'course:' + id, open: 'true' }).expect(400);
});

test('revision numbers, workshop corrections and recent history stay bounded', async () => {
  const revision = 'revision:premiere';
  const expected = catalog[revision].expected;
  const workshop = Object.keys(catalog).find(k => k.startsWith('workshop:'));
  const helped = catalog[workshop].expected.slice();
  helped[0] = null;
  const events = Array.from({ length: 14 }, (_, i) => ({ key: revision, answers: expected, attempt: 'revision-test-' + i }));
  const { body } = await record(second, ...events, { key: workshop, answers: helped, attempt }).expect(200);
  assert.equal(body.records[revision].history.length, 10);
  assert.equal(body.records[revision].attempts, 14);
  assert.equal(body.records[revision].first, expected.length);
  assert.deepEqual(body.records[workshop].missed, [0]);
  assert.equal(body.records[workshop].wrongOptions, undefined);
  assert.equal(body.records[workshop].last, helped.length - 1);
  await record(second, { key: revision, answers: [null], attempt }).expect(400);
});

test('access codes ignore case and spaces for both login and password changes', async () => {
  const pupil = (await request(app).post('/api/auth/join').send({ username: 'Céleste' }).expect(201)).body;
  await request(app).post('/api/auth/join').send({ username: 'CÉLESTE' }).expect(409);
  const currentPassword = pupil.accessCode.toLowerCase().replaceAll('-', ' ');
  const logged = await request(app).post('/api/auth/login').send({ username: 'céleste', password: currentPassword }).expect(200);
  assert.equal(pupil._id, logged.body._id);
  await request(app).post('/api/auth/change-password').set(auth(pupil))
    .send({ currentPassword, newPassword: 'a-different-password' }).expect(200);
  await get(pupil).expect(401);
  await request(app).post('/api/auth/login').send({ username: 'Céleste', password: pupil.accessCode }).expect(401);
  await request(app).post('/api/auth/login').send({ username: 'Céleste', password: 'a-different-password' }).expect(200);
});

test('first social profile is private, then changes to its avatar and visibility are explicit', async () => {
  const base = '/api/social/profile';
  const original = await request(app).get(base).set(auth(first)).expect(200);
  assert.equal(original.body.settings.privateProfile, true);
  await request(app).get(base + '/' + first._id).expect(403);
  await request(app).get(base + '/' + first._id).set(auth(second)).expect(403);
  await request(app).post(base + '/' + first._id + '/follow').set(auth(second)).expect(403);
  await request(app).put(base).set(auth(first)).send({ avatarUrl: '/avatars/diatomee.svg' }).expect(200);
  const saved = await request(app).get(base).set(auth(first)).expect(200);
  assert.equal(saved.body.avatar.url, '/avatars/diatomee.svg');
  assert.equal(saved.body.settings.privateProfile, true);
  await request(app).put(base).set(auth(first)).send({ settings: { privateProfile: false } }).expect(200);
  const shared = await request(app).get(base + '/' + first._id).expect(200);
  assert.equal(shared.body.settings.privateProfile, false);
  assert.doesNotMatch(JSON.stringify(shared.body), /studyRecords|studyGroup|accessCode|password/);
  const reset = await request(app).put(base).set(auth(first)).send({ avatarUrl: '', settings: { privateProfile: true } }).expect(200);
  assert.equal(reset.body.avatar.url, '');
});

test('un parcours se reprend par critère, sans texte ni détail des cases pour la classe', async () => {
  const key = 'path:premiere-mesures';
  const base = { key, written: true, index: 0 };
  await record(second, { ...base, checks: [0, 0] }).expect(400);
  await record(second, { ...base, checks: [2] }).expect(400);
  await record(second, { ...base, written: false, checks: [0] }).expect(400);
  const started = (await record(second, { ...base, checks: [0], text: 'Confidentiel' }).expect(200)).body.records[key];
  assert.deepEqual(started.stages[0], { written: true, checks: [0] });
  assert.deepEqual(started.marked, []);
  const done = (await record(second, { ...base, checks: [1, 0] }).expect(200)).body.records[key];
  assert.deepEqual(done.marked, [0]);
  const seen = (await get(teacher, 'class').expect(200)).body.students.find(s => s.username === 'Corail').records[key];
  assert.equal(seen.stages, undefined);
  assert.equal(seen.written, 1);
  assert.deepEqual(seen.marked, [0]);
  const reopened = (await record(second, { ...base, checks: [] }).expect(200)).body.records[key];
  assert.deepEqual(reopened.marked, []);
});

test('simultaneous initial profile reads create just one private profile', async () => {
  const user = (await request(app).post('/api/auth/join').send({ username: 'Quartz' }).expect(201)).body;
  const read = () => request(app).get('/api/social/profile').set(auth(user)).expect(200);
  const responses = await Promise.all(Array.from({ length: 6 }, read));
  assert.equal(new Set(responses.map(r => r.body._id)).size, 1);
  assert.ok(responses.every(r => r.body.settings.privateProfile && r.body.user.username === 'Quartz'));
  const save = patch => request(app).put('/api/social/profile').set(auth(user)).send(patch).expect(200);
  await save({ displayName: 'Quartz rose', socialLinks: { website: 'https://example.org/' } });
  await save({ bio: 'Bonjour', socialLinks: { github: 'https://github.com/' } });
  const result = await read();
  assert.equal(result.body.displayName, 'Quartz rose');
  assert.equal(result.body.socialLinks.website, 'https://example.org/');
  assert.equal(result.body.settings.privateProfile, true);
});

test('simultaneous registrations or a rename cannot reserve the same pseudo in another case', async () => {
  await User.init();
  const join = username => request(app).post('/api/auth/join').send({ username });
  const result = await Promise.all(['Érable', 'e\u0301rable', 'ÉRABLE'].map(join));
  assert.deepEqual(result.map(r => r.status).sort(), [201, 409, 409]);
  const account = result.find(r => r.status === 201).body;
  await request(app).post('/api/auth/login').send({ username: 'érABle', password: account.accessCode }).expect(200);
  const rename = username => request(app).put('/api/admin/users/' + account._id + '/username').set(auth(teacher)).send({ username });
  await rename('CORAIL').expect(400);
  await rename('a').expect(400);
  await rename('Fougère').expect(200);
  await join('FOUGÈRE').expect(409);
  await join('Érable').expect(201);
  assert.equal((await User.findById(account._id).lean()).usernameKey, undefined);
});

test('bulk group assignment is restricted to students and preflights the entire selection', async () => {
  const ids = [first._id, second._id];
  const admin = await User.findOne({ role: 'admin' });
  const put = (studentIds, group = ' 1 STL  A ', as = teacher) =>
    request(app).put('/api/progress/class').set(auth(as)).send({ studentIds, group });
  await put(ids, 'Classe', first).expect(403);
  for (const invalid of [[], null, [0], [ids[0], ids[0].toUpperCase()], [ids[0], 'élève'], Array(201).fill(ids[0])]) {
    await put(invalid).expect(400);
  }
  await put(ids, 'A'.repeat(41)).expect(400);
  await put(ids, 'Ligne\nsuivante').expect(400);
  await put([...ids, String(admin._id)]).expect(404);
  assert.equal((await get(first)).body.group, 'T STL B');
  const { body } = await put(ids).expect(200);
  assert.deepEqual(body, { count: 2, group: '1 STL A' });
  for (const user of [first, second]) assert.equal((await get(user)).body.group, '1 STL A');
  await put([first._id], '').expect(200);
  assert.equal((await get(first)).body.group, '');
  assert.equal((await get(second)).body.group, '1 STL A');
});

test('live view sends a short acknowledgment until a result, class or TP changes', async () => {
  const pupil = (await request(app).post('/api/auth/join').send({ username: 'Lumiere-35' }).expect(201)).body;
  const snapshot = (await get(teacher, 'class').expect(200)).body;
  const poll = version => get(teacher, 'class?since=' + version).expect(200);
  assert.match(snapshot.version, /^[\w-]{43}$/);
  assert.deepEqual((await poll(snapshot.version)).body, { unchanged: true, version: snapshot.version });
  await get(pupil, 'class?since=' + snapshot.version).expect(403);
  await record(pupil, { key: 'course:s1-enzymes-voies', open: true }).expect(200);
  const study = (await poll(snapshot.version)).body;
  assert.notEqual(study.version, snapshot.version);
  assert.ok(study.students.find(s => s._id === pupil._id).records['course:s1-enzymes-voies']);
  await request(app).put('/api/progress/class/' + pupil._id).set(auth(teacher)).send({ group: 'STL C' }).expect(200);
  const changed = (await poll(study.version)).body;
  assert.notEqual(changed.version, study.version);
  const copy = await LabSubmission.create({
    user: pupil._id, usernameSnapshot: pupil.username, activityId: 'exemple', activityTitle: 'Exemple', submissionHtml: '<p>Privé</p>',
  });
  const deposited = (await poll(changed.version)).body;
  assert.notEqual(deposited.version, changed.version);
  assert.equal(JSON.stringify(deposited).includes('Privé'), false);
  assert.deepEqual((await poll(deposited.version)).body, { unchanged: true, version: deposited.version });
  await LabSubmission.updateOne({ _id: copy._id }, { 'review.status': 'reviewed' });
  assert.notEqual((await poll(deposited.version)).body.version, deposited.version);
});

test('a class task follows group membership and can be changed without touching any results', async () => {
  const pupil = (await request(app).post('/api/auth/join').send({ username: 'Ciel44' }).expect(201)).body;
  const setGroup = group => request(app).put('/api/progress/class/' + pupil._id).set(auth(teacher)).send({ group }).expect(200);
  const submit = (body, as = teacher) => request(app).put('/api/progress/task').set(auth(as)).send(body);
  const clear = (version, as = teacher) => request(app).delete('/api/progress/task/' + version).set(auth(as));
  const body = { group: '1 STL A / B', lesson: 's1-enzymes-voies', steps: ['quiz', 'course', 'retry'], due: '2027-01-15' };
  await submit(body, pupil).expect(403);
  await submit(body).expect(404);
  await setGroup(body.group);
  const before = (await get(teacher, 'class').expect(200)).body.version;
  for (const invalid of [{ due: '2027-02-29' }, { lesson: 'ailleurs' }, { steps: [] }, { steps: ['quiz', 'quiz'] },
    { steps: ['retry'] }, { steps: ['libre'] }, { group: [] }, { version: {} }, { part: 0 }, { part: '3' },
    { part: 6 }, { part: 1.5 }, { activity: 1 }, { activity: 4, steps: ['guide'] }, { part: 2, steps: ['quiz'] }]) {
    await submit({ ...body, ...invalid }).expect(400);
  }
  const created = (await submit(body).expect(201)).body.task;
  assert.ok(created.version);
  await submit(body).expect(409);
  const overview = (await get(teacher, 'class?since=' + before).expect(200)).body;
  assert.ok(overview.tasks.some(t => t.version === created.version));
  const assigned = (await get(pupil).expect(200)).body.task;
  assert.deepEqual(assigned, { steps: ['course', 'quiz', 'retry'], lesson: body.lesson, due: body.due });
  assert.equal((await get(second).expect(200)).body.task, null);
  const work = { key: 'course:' + body.lesson, index: 0, checked: true };
  await record(pupil, work).expect(200);
  await setGroup('Autre classe');
  assert.equal((await get(pupil).expect(200)).body.task, null);
  await setGroup(body.group);
  const amended = (await submit({ ...created, steps: ['guide', 'critique', 'cards'], due: '' }).expect(200)).body.task;
  await submit(created).expect(409);
  await clear(created.version).expect(409);
  await clear(amended.version, pupil).expect(403);
  assert.deepEqual((await get(pupil)).body.task.steps, ['critique', 'guide', 'cards']);
  const focus = (await submit({ ...amended, steps: ['course', 'guide'], part: 2, activity: 3 }).expect(200)).body.task;
  assert.deepEqual((await get(pupil)).body.task, { lesson: body.lesson, due: '', steps: ['course', 'guide'], part: 2, activity: 3 });
  const shown = (await get(teacher, 'class').expect(200)).body.tasks.find(t => t.version === focus.version);
  assert.deepEqual(shown, focus);
  const broad = (await submit({ ...body, version: focus.version }).expect(200)).body.task;
  assert.deepEqual((await get(pupil)).body.task, assigned);
  await clear(broad.version).expect(200);
  const after = (await get(pupil).expect(200)).body;
  assert.equal(after.task, null);
  assert.deepEqual(after.records[work.key].marked, [0]);
});

test('la classe peut recevoir un dossier de synthèse ou le bac blanc en conservant ses déclarations', async () => {
  const pupil = (await request(app).post('/api/auth/join').send({ username: 'Encre37' }).expect(201)).body;
  const group = 'Terminale écriture';
  await request(app).put('/api/progress/class/' + pupil._id).set(auth(teacher)).send({ group }).expect(200);
  const submit = (body, as = teacher) => request(app).put('/api/progress/task').set(auth(as)).send({ group, ...body });
  const lesson = 'synthese:pommes';
  const task = { lesson, steps: ['proofread', 'draft'] };
  await submit(task, pupil).expect(403);
  for (const bad of [{ lesson: 'synthese:libre' }, { lesson: 'bac:bleu' }, { lesson: 's1-enzymes-voies' },
    { steps: ['quiz'] }, { steps: ['rewrite', 'course'] }, { steps: ['exam'] }, { steps: ['draft', 'draft'] },
    { steps: ['guide'] }, { steps: [] }, { activity: 2 }, { part: 1 }, { steps: 'draft' }]) {
    await submit({ ...task, ...bad }).expect(400);
  }
  const course = (await submit({ lesson: 's1-enzymes-voies', part: 2, steps: ['course'] }).expect(201)).body.task;
  const writing = (await submit({ ...task, version: course.version }).expect(200)).body.task;
  assert.deepEqual((await get(pupil)).body.task, { lesson, steps: ['draft', 'proofread'], due: '' });
  assert.equal((await get(second)).body.task, null);
  await record(pupil, { key: lesson, index: 0, checked: true }).expect(200);
  const full = { lesson: 'synthese:bleu', steps: ['rewrite', 'proofread', 'draft', 'exam'] };
  await submit({ ...full, version: course.version }).expect(409);
  const exam = (await submit({ ...full, version: writing.version }).expect(200)).body.task;
  const me = (await get(pupil)).body;
  assert.deepEqual(me.task, { lesson: full.lesson, steps: ['exam', 'draft', 'proofread', 'rewrite'], due: '' });
  assert.deepEqual(me.records[lesson].marked, [0]);
  await request(app).delete('/api/progress/task/' + exam.version).set(auth(teacher)).expect(200);
  assert.deepEqual((await get(pupil)).body.records[lesson].marked, [0]);
});

test('une copie à corriger ne mémorise que rédaction et comparaison dans cet ordre', async () => {
  const key = 'critique:s1-enzymes-voies';
  const written = { key, index: 0, checked: true, draft: 'brouillon privé' };
  const reviewed = { key, index: 1, checked: true };
  const result = await record(second, reviewed).expect(200);
  assert.equal(result.body.records[key], undefined);
  const completed = await record(second, written, reviewed).expect(200);
  assert.deepEqual(completed.body.records[key].marked, [0, 1]);
  assert.equal(JSON.stringify(completed.body).includes(written.draft), false);
  const cleared = await record(second, { ...written, checked: false }, reviewed).expect(200);
  assert.deepEqual(cleared.body.records[key].marked, []);
});

test('invitation de classe temporaire, préinscription par pseudo et inscription d’un compte existant', async () => {
  const invite = (group, as = teacher) => request(app).post('/api/progress/invitations').set(auth(as)).send({ group });
  const register = data => request(app).post('/api/auth/join').send(data);
  const join = (user, classCode) => request(app).post('/api/progress/join-class').set(auth(user)).send({ classCode });
  const remove = (id, as = teacher) => request(app).delete('/api/progress/invitations/' + id).set(auth(as));
  const group = 'STL Brume';
  const empty = (await get(teacher, 'class').expect(200)).body;
  await get(first, 'invitations').expect(403);
  await invite(group, second).expect(403);
  for (const value of [' ', 'AAAA'.repeat(11), { group }, '=Cours']) await invite(value).expect(400);
  const { invitation } = (await invite('  STL   Brume  ').expect(201)).body;
  assert.equal(invitation.group, group);
  assert.match(invitation.code, /^[A-HJ-NP-Z2-9]{10}$/);
  assert.ok(Math.abs(Date.parse(invitation.expiresAt) - Date.now() - 86400000) < 15000);
  await invite(group).expect(409);
  const listed = (await get(teacher, 'invitations').expect(200)).body;
  assert.deepEqual(listed.invitations, [invitation]);
  const fresh = (await get(teacher, 'class?since=' + empty.version).expect(200)).body;
  assert.ok(fresh.openGroups.includes(group));
  assert.equal(JSON.stringify(fresh).includes(invitation.code), false);
  await remove(invitation._id, first).expect(403);
  await join(teacher, invitation.code).expect(403);
  const task = { group, lesson: 's1-enzymes-voies', steps: ['guide'], activity: 3 };
  await request(app).put('/api/progress/task').set(auth(teacher)).send(task).expect(201);
  const code = invitation.code.slice(0, 5) + '-' + invitation.code.slice(5);
  for (const classCode of [null, {}, '1234', first.accessCode]) {
    await register({ username: 'Cerisier', classCode }).expect(400);
  }
  const created = (await register({ username: 'Cerisier', classCode: code.toLowerCase(), studyGroup: 'Autre' }).expect(201)).body;
  assert.equal(created.role, 'student');
  const personal = (await get(created).expect(200)).body;
  assert.equal(personal.group, group);
  assert.equal(personal.task.activity, 3);
  assert.equal(JSON.stringify(personal).includes(invitation.code), false);
  const existing = (await register({ username: 'Verveine', studyGroup: group }).expect(201)).body;
  assert.equal((await get(existing)).body.group, '');
  await join(existing, code).expect(200);
  await join(existing, code).expect(200);
  const other = (await invite('Autre classe STL').expect(201)).body.invitation;
  await join(existing, other.code).expect(409);
  await remove(invitation._id).expect(200);
  await register({ username: 'Basilic', classCode: code }).expect(400);
  assert.equal((await get(existing)).body.group, group);
  const Invitation = require('../models/ClassInvitation');
  await Invitation.updateOne({ _id: other._id }, { $set: { expiresAt: new Date(0) } });
  await register({ username: 'Basilic', classCode: other.code }).expect(400);
  assert.deepEqual((await get(teacher, 'invitations')).body.invitations, []);
  const renewed = (await invite(other.group).expect(201)).body.invitation;
  assert.notEqual(renewed.code, other.code);
  await remove(other._id).expect(200);
  await register({ username: 'Basilic', classCode: renewed.code }).expect(201);
});

test('delayed recall uses server time, keeps the full score and ignores repeated or early events', async () => {
  const wrong = (answers[0] + 1) % catalog[key].options[0];
  const person = (await request(app).post('/api/auth/join').send({ username: 'Ciel' }).expect(201)).body;
  const round = 'recall-quiz-attempt';
  const correction = { key, round, index: 0, value: answers[0] };
  await record(person, { key, attempt: round, answers: [wrong, ...answers.slice(1)] }, correction).expect(200);
  const early = { ...correction, recall: 0, when: '2037-01-01', at: '2037-01-01' };
  const initial = (await record(person, early).expect(200)).body.records[key];
  assert.equal(initial.recall[0].tries, 0);
  await record(person, { ...correction, recall: -1 }).expect(400);
  const setPast = () => User.updateOne({ _id: person._id }, {
    $set: { ['studyRecords.' + key + '.recall.0.at']: '2020-12-10T09:00:00.000Z' },
  });
  await setPast();
  const failed = (await record(person, { ...early, value: wrong, passed: true }).expect(200)).body.records[key];
  assert.equal(failed.recall[0].passed, false);
  assert.equal(failed.recall[0].tries, 1);
  await setPast();
  const stale = (await record(person, early).expect(200)).body.records[key];
  assert.equal(stale.recall[0].tries, 1);
  const success = (await record(person, { ...correction, recall: 1 }).expect(200)).body.records[key];
  assert.equal(success.recall[0].passed, true);
  assert.equal(success.last, answers.length - 1);
  assert.equal(success.attempts, 1);
  const student = (await get(teacher, 'class').expect(200)).body.students.find(s => s._id === person._id);
  assert.deepEqual(Object.keys(student.records[key].recall[0]).sort(), ['at', 'passed', 'tries']);
});

test('figure et quiz sont indépendants, une manipulation ne valide rien et la première réussite reste acquise', async () => {
  const pupil = (await request(app).post('/api/auth/join').send({ username: 'Onyx-Fig' }).expect(201)).body;
  const figure = 'figure:s1-enzymes-voies';
  const expose = { key: figure, open: true, last: 1 };
  const expected = catalog[figure].expected[0];
  const wrong = { key: figure, answers: [(expected + 1) % 3], attempt: 'figure-first-try' };
  const opened = (await record(pupil, expose).expect(200)).body.records[figure];
  assert.ok(opened.openedAt);
  assert.equal(opened.last, undefined);
  await record(pupil, { ...wrong, answers: [123] }).expect(400);
  const retry = (await record(pupil, wrong, wrong, expose).expect(200)).body.records[figure];
  assert.equal(retry.attempts, 1);
  assert.equal(retry.first, 0);
  const passed = { key: figure, attempt: 'figure-second-try', answers: [expected] };
  const records = (await record(pupil, passed, { ...wrong, attempt: 'late-arrival' }).expect(200)).body.records;
  assert.equal(records[figure].attempts, 2);
  assert.equal(records[figure].last, 1);
  assert.equal(records[key], undefined);
  const student = (await get(teacher, 'class').expect(200)).body.students.find(s => s._id === pupil._id);
  assert.equal(student.records[figure].last, 1);
  assert.deepEqual(student.records[figure].history.map(round => round.score), [0, 1]);
});

test('sync différentielle, retour à un état complet en cas de révision absente ou dépassée', async () => {
  const pupil = (await request(app).post('/api/auth/join').send({ username: 'Cyan-Mer' }).expect(201)).body;
  const send = (revision, events) => request(app).post('/api/progress/me').set(auth(pupil)).send({ revision, events });
  const a = { key: 'course:s1-enzymes-voies', index: 0, checked: true };
  const b = { key: 'guide:s1-enzymes-voies', index: 1, checked: true };
  const first = (await send(0, [a,b]).expect(200)).body;
  assert.equal(first.revision, 1);
  assert.deepEqual(first.records[a.key].marked, [0]);
  const next = (await send(1, [{...a, index: 1}]).expect(200)).body;
  assert.equal(next.revision, 2);
  assert.deepEqual(Object.keys(next.updates), [a.key]);
  assert.deepEqual(next.updates[a.key].marked, [0,1]);
  assert.equal(next.records, undefined);
  const old = (await send(1, [{...b, index: 2}]).expect(200)).body;
  assert.equal(old.revision, 3);
  assert.deepEqual(old.records[a.key].marked, [0,1]);
  assert.deepEqual(old.records[b.key].marked, [1,2]);
  assert.equal(old.updates, undefined);
  const combo = (await send(3, [{ key, answers: answers.slice(0,1), attempt }, { ...a, checked: false }]).expect(200)).body;
  assert.deepEqual(combo.updates[a.key].marked, [1]);
  assert.equal(combo.updates[key].pending.count, 1);
  const state = (await get(pupil).expect(200)).body;
  assert.equal(state.revision, 4);
  assert.deepEqual(state.records[b.key].marked, [1,2]);
  assert.equal(state.records[key].pending.count, 1);
  const legacy = (await record(pupil, { key, answers, attempt }).expect(200)).body;
  assert.equal(legacy.records[key].last, answers.length);
  assert.equal(legacy.revision, 5);
});

test('l’actualisation de classe ne recharge que les historiques ayant changé et garde les réponses en cours privées', async () => {
  const pupil = (await request(app).post('/api/auth/join').send({ username: 'Quartz-Suivi' }).expect(201)).body;
  const before = (await get(teacher, 'class').expect(200)).body;
  const revisions = Object.fromEntries(before.students.map(student => [student._id, student.revision]));
  const refresh = (user, rev = revisions) => request(app).post('/api/progress/class?since=' + before.version)
    .set(auth(user)).send({ revisions: rev });
  await refresh(pupil).expect(403);
  await refresh(teacher, { abc: 'non' }).expect(400);
  assert.equal((await refresh(teacher).expect(200)).body.unchanged, true);
  await record(pupil, { key, answers: answers.slice(0,2), attempt }).expect(200);
  const updated = (await refresh(teacher).expect(200)).body;
  const fresh = updated.students.filter(student => !student.retained);
  assert.deepEqual(fresh.map(s => s._id), [pupil._id]);
  assert.equal(fresh[0].revision, 1);
  assert.deepEqual(fresh[0].records[key].pending, { count: 2 });
  assert.equal(updated.students.length, before.students.length);
  assert(updated.students.filter(s => s.retained).every(s => !s.records));
  assert.equal(updated.version, (await get(teacher, 'class').expect(200)).body.version);
  await User.updateOne({ _id: pupil._id }, { studyGroup: 'Terminale STL B' });
  const renamed = (await refresh(teacher, { ...revisions, [pupil._id]: 1 }).expect(200)).body;
  assert.equal(renamed.students.find(s => s._id === pupil._id).group, 'Terminale STL B');
  assert(renamed.students.every(s => s.retained));
  await User.deleteOne({ _id: pupil._id });
  const removed = (await refresh(teacher).expect(200)).body;
  assert(!removed.students.find(s => s._id === pupil._id));
});

test('un dossier de référence renseigne la consigne sans transmettre les textes', async () => {
  const pupil = (await request(app).post('/api/auth/join').send({ username: 'Quartz-D' }).expect(201)).body;
  const group = 'Test fiches';
  await request(app).put('/api/progress/class/' + pupil._id).set(auth(teacher)).send({ group }).expect(200);
  const assign = lesson => request(app).put('/api/progress/task').set(auth(teacher)).send({ lesson, group, steps: ['reading'] });
  const lesson = 'l4-numerique';
  const key = 'reading:' + lesson;
  await assign('s1-enzymes-voies').expect(400);
  const { version } = (await assign(lesson).expect(201)).body.task;
  assert.deepEqual((await get(pupil)).body.task.steps, ['reading']);
  await record(pupil, { key, checked: true, index: 3 }).expect(400);
  const events = [0, 1, 2].map(index => ({ key, index, checked: true, text: 'brouillon non partagé' }));
  await record(pupil, ...events).expect(200);
  const me = (await get(pupil)).body.records[key];
  const scoped = (await get(teacher, 'class')).body.students.find(s => s._id === pupil._id).records[key];
  for (const result of [me, scoped]) {
    assert.deepEqual(result.marked, [0, 1, 2]);
    assert.equal(result.total, 3);
    assert.ok(!JSON.stringify(result).includes('brouillon'));
  }
  await request(app).delete('/api/progress/task/' + version).set(auth(teacher)).expect(200);
});

test('lesson assignment choices contain only group counts and current tasks for the teacher', async () => {
  const pupil = (await request(app).post('/api/auth/join').send({ username: 'Cercle12' }).expect(201)).body;
  const group = 'TSTL 32';
  await get(pupil, 'task').expect(403);
  await request(app).get('/api/progress/task').expect(401);
  const assign = value => request(app).put('/api/progress/class/' + pupil._id).set(auth(teacher)).send({ group: value }).expect(200);
  const invite = (await request(app).post('/api/progress/invitations').set(auth(teacher)).send({ group }).expect(201)).body.invitation;
  const open = (await get(teacher, 'task').expect(200)).body;
  assert.deepEqual(open.groups.find(item => item.name === group), { name: group, count: 0 });
  assert(!JSON.stringify(open).includes(invite.code));
  await assign(group);
  const task = { group, lesson: 'c8b-spectrophotometrie', steps: ['figure'] };
  const created = (await request(app).put('/api/progress/task').set(auth(teacher)).send(task).expect(201)).body.task;
  const choices = (await get(teacher, 'task').expect(200)).body;
  assert.deepEqual(choices.groups.find(g => g.name === group), { name: group, count: 1 });
  assert.deepEqual(choices.tasks.find(t => t.group === group), { ...task, due: '', version: created.version });
  assert.doesNotMatch(JSON.stringify(choices), /Cercle12|_id|username|records|token|password/);
  const before = (await get(pupil, 'me?since=0').expect(200)).body;
  assert.equal(before.records, undefined);
  assert.deepEqual(before.task, { lesson: task.lesson, steps: task.steps, due: '' });
  const result = await record(pupil, { key, attempt, answers }).expect(200);
  const after = (await get(pupil, 'me?since=0').expect(200)).body;
  assert.equal(after.records[key].last, answers.length);
  assert.equal(after.revision, result.body.revision);
  await assign('');
  await request(app).delete('/api/progress/invitations/' + invite._id).set(auth(teacher)).expect(200);
  const unchanged = (await get(pupil, 'me?since=' + after.revision).expect(200)).body;
  assert.deepEqual(unchanged, { unchanged: true, revision: after.revision, group: '', task: null, submissions: [] });
  assert.equal((await get(pupil, 'me?since=invalid').expect(200)).body.records[key].last, answers.length);
  const empty = (await get(teacher, 'task').expect(200)).body;
  assert(!empty.groups.some(g => g.name === group));
  assert(!empty.tasks.some(t => t.group === group));
});

test('daily challenge is marked once, separate from courses, with no answers in the teacher response', async () => {
  const { dailyPlan, parisDay, dayOffset } = await import('../learning/daily.mjs');
  const pupil = (await request(app).post('/api/auth/join').send({ username: 'CielDuJour' }).expect(201)).body;
  const day = parisDay();
  const key = 'daily:terminale';
  const plan = dailyPlan('terminale', day);
  const correct = plan.map(({ lesson, index }) => catalog['quiz:' + lesson].expected[index]);
  const firstAnswer = (correct[0] + 1) % 3;
  const draft = { key, attempt, day, answers: [firstAnswer], score: 3 };
  await record(pupil, { ...draft, day: dayOffset(day, 1) }).expect(400);
  await record(pupil, { ...draft, answers: [-1] }).expect(400);
  await record(pupil, draft).expect(200);
  const read = async () => (await get(teacher, 'class').expect(200)).body.students.find(s => s._id === pupil._id).records;
  assert.deepEqual((await read())[key].pending, { count: 1 });
  assert.deepEqual((await get(pupil)).body.records[key].pending.answers, [firstAnswer]);
  await record(pupil, { ...draft, answers: correct }).expect(200);
  assert.equal((await read())[key].pending.count, 1);
  const finish = { ...draft, answers: [firstAnswer, ...correct.slice(1)] };
  await record(pupil, finish, finish).expect(200);
  await record(pupil, { ...draft, attempt: 'new-daily-attempt', answers: correct }).expect(200);
  const results = await read();
  assert.deepEqual(Object.keys(results), [key]);
  assert.deepEqual(results[key].days.map(item => item.score), [2]);
  assert.equal(results[key].result, undefined);
  assert.equal(results[key].pending, undefined);
});
