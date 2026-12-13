process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = require('node:crypto').randomBytes(32).toString('hex');
const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const app = require('../app');
const { formulaCourses, limits } = require('../learning/formulas.mjs');
const catalog = require('../learning/catalog.json');

let server, alice, other, teacher;
const url = '/api/progress/me/formulas';
const auth = u => ({ Authorization: 'Bearer ' + generateToken(u._id, u.role) });
const read = (user, path = url) => request(app).get(path).set(auth(user));
const save = (user, id, card, base = 0) => request(app).put(url + '/' + id).set(auth(user)).send({ base, card });
const personal = 'perso-' + 'e'.repeat(32);
const content = { title: ' Mon mémo ', formula: 'y = 2x', purpose: 'Trouver le double', terms: [['x', 'Valeur de départ', ''], ['y', 'Résultat', '']], note: 'Privé-8761' };
test.before(async () => {
  server = await MongoMemoryServer.create();
  process.env.MONGO_URI = server.getUri();
  await require('../config/db')();
  [alice, other, teacher] = await User.create(['Prisme', 'Corail', 'Adulte'].map((username, index) =>
    ({ username, role: index === 2 ? 'admin' : 'student', password: 'mot-de-passe-test' })));
});
test.after(async () => { await mongoose.disconnect(); await server?.stop(); });

test('all built-in identifiers point to actual courses', () => {
  for (const [id, courses] of Object.entries(formulaCourses)) {
    assert.match(id, /^[a-z-]+$/);
    for (const c of courses) assert.ok(catalog['course:' + c], c);
  }
});
test('a private notebook follows the account, without entering results, profiles or the teacher view', async () => {
  await request(app).get(url).expect(401);
  await request(app).put(url + '/portion').send({ base: 0, card: {} }).expect(401);
  assert.deepEqual((await read(alice).expect(200)).body, { revision: 0, cards: {} });
  const result = await save(alice, personal, { content, role: 'admin', _id: other._id }).expect(200);
  assert.match(result.headers['cache-control'], /no-store/);
  const card = result.body.cards[personal].card;
  assert.equal(card.content.title, 'Mon mémo');
  assert.equal(card.role, undefined);
  assert.equal(card._id, undefined);
  assert.deepEqual((await read(alice).expect(200)).body, result.body);
  for (const res of [
    await read(other, url + '?id=' + alice._id).expect(200), await read(teacher).expect(200),
    await read(teacher, '/api/progress/class').expect(200), await read(alice, '/api/progress/me').expect(200),
  ]) assert.doesNotMatch(JSON.stringify(res.body), /Privé-8761|formulaBook|perso-eeee/);
  const user = await User.findById(alice._id).lean();
  assert.equal(user.formulaBook, undefined);
  assert.equal(user.formulaRevision, undefined);
  assert.equal(user.role, 'student');
});
test('concurrent changes to different cards survive and a retried request is idempotent', async () => {
  const values = { 'portion': { rating: 'known' }, 'pente': { content }, 'frequence': { hidden: true } };
  await Promise.all(Object.entries(values).map(([id, value]) => save(other, id, value).expect(200)));
  const retry = await save(other, 'pente', { content }).expect(200);
  assert.equal(retry.body.revision, 3);
  assert.equal(retry.body.cards.portion.card.rating, 'known');
  assert.equal(retry.body.cards.frequence.card.hidden, true);
});
test('a stale device cannot overwrite or delete a later edit', async () => {
  const { version } = (await read(alice)).body.cards[personal];
  const edit = await save(alice, personal, { content: { ...content, title: 'Correction' } }, version).expect(200);
  await save(alice, personal, { content }, version).expect(409);
  await save(alice, personal, null, version).expect(409);
  const latest = edit.body.cards[personal].version;
  assert.deepEqual((await save(alice, personal, null, latest).expect(200)).body.cards, {});
  await save(alice, personal, null, latest).expect(200);
  await save(alice, personal, { content }, latest).expect(409);
});
test('malformed, incomplete or unbounded fiches are rejected', async () => {
  for (const id of ['id.inconnu', 'perso-abcd', 'constructor', 'prototype', 'formule-inconnue']) {
    await save(teacher, id, { content }).expect(400);
  }
  for (const entry of [{}, { rating: 'bien', content }, { content: {} }, { hidden: true, content },
    ...[{ formula: ' ' }, { title: 'A'.repeat(55) }, { terms: [] }, { terms: [null] },
      { terms: [content.terms[0], content.terms[0]] }, { purpose: {} }].map(diff => ({ content: { ...content, ...diff } })),
  ]) await save(teacher, personal, entry).expect(400);
  await save(teacher, 'portion', {}, -1).expect(400);
  assert.deepEqual((await read(teacher)).body.cards, {});
});
test('the personal allowance never removes or locks existing fiches', async () => {
  const ids = Array.from({ length: limits.personal }, (_, i) => 'perso-' + i.toString(16).padStart(32, '0'));
  await User.updateOne({ _id: teacher._id }, { $set: { formulaRevision: 7,
    formulaBook: Object.fromEntries(ids.map(id => [id, { version: 7, card: { content } }])) } });
  await save(teacher, personal, { content }).expect(422);
  await save(teacher, 'portion', { rating: 'review' }).expect(200);
  await save(teacher, ids[0], null, 7).expect(200);
  await save(teacher, personal, { content }).expect(200);
});
