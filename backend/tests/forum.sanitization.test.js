process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'biogy-test-secret';

const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');

const app = require('../app');
const connectDB = require('../config/db');
const Topic = require('../models/Topic');
const Discussion = require('../models/Discussion');
const Profile = require('../models/Profile');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');

let mongoServer;

const createUserAndToken = async (username) => {
  const registerResponse = await request(app)
    .post('/api/auth/register')
    .send({
      username,
      password: 'password123',
    });

  return registerResponse.body;
};

test.before(async () => {
  mongoServer = await MongoMemoryServer.create();
  process.env.MONGO_URI = mongoServer.getUri();
  await connectDB();
});

test.after(async () => {
  await mongoose.connection.close();
  await mongoServer.stop();
});

test.beforeEach(async () => {
  await mongoose.connection.db.dropDatabase();
});

test('filter unanswered public threads by chapter before pagination and keep personal filters private', async () => {
  const first = await createUserAndToken('Silex34');
  const second = await createUserAndToken('Sauge28');
  const lesson = 's1-enzymes-voies';
  const create = (user, title, chapter = lesson) => request(app).post('/api/forum/topics')
    .set('Authorization', 'Bearer ' + user.token)
    .send({ title, content: 'Je compare les deux courbes.', category: 'question', lesson: chapter });
  await create(first, 'Invalide', 'inconnu').expect(400);
  const solved = (await create(first, 'Un graphique', lesson).expect(201)).body;
  assert.equal(solved.lesson, lesson);
  const open = (await create(second, 'Une légende').expect(201)).body;
  const closed = (await create(first, 'Discussion terminée').expect(201)).body;
  await Topic.updateOne({ _id: closed._id }, { $set: { isClosed: true } });
  await create(second, 'Autre cours', '').expect(201);
  const reply = (await request(app).post('/api/forum/topics/' + solved._id + '/discussions')
    .set('Authorization', 'Bearer ' + second.token).field('content', 'Compare les unités.').expect(201)).body;
  const filter = '/api/forum/topics?lesson=' + lesson + '&unanswered=1&limit=1';
  const before = (await request(app).get(filter).expect(200)).body;
  assert.equal(before.pagination.total, 1);
  assert.equal(before.topics[0]._id, open._id);
  await request(app).get('/api/forum/topics/mine').expect(401);
  const mine = await request(app).get('/api/forum/topics/mine?lesson=' + lesson)
    .set('Authorization', 'Bearer ' + first.token).expect(200);
  assert.match(mine.headers['cache-control'], /no-store/);
  assert.deepEqual(mine.body.topics.map(topic => topic._id).sort(), [closed._id, solved._id].sort());
  await Discussion.updateOne({ _id: reply._id }, { $set: { isDeleted: true } });
  await Topic.updateMany({}, { $unset: { openingDiscussionId: '' } });
  const p1 = (await request(app).get(filter).expect(200)).body;
  const p2 = (await request(app).get(filter + '&page=2').expect(200)).body;
  assert.equal(p2.pagination.total, 2);
  assert.equal(p2.pagination.pages, 2);
  assert.deepEqual([p1.topics[0]._id, p2.topics[0]._id].sort(), [open._id, solved._id].sort());
  await Discussion.deleteMany({ topic: open._id });
  await Discussion.create({ topic: open._id, user: solved.user._id, content: 'Ancienne réponse.' });
  const legacy = (await request(app).get(filter).expect(200)).body;
  assert.equal(legacy.pagination.total, 1);
  assert.equal(legacy.topics[0]._id, solved._id);
});

test('forum discussions are escaped before being returned by the API', async () => {
  const user = await createUserAndToken('forum-user');

  const topicResponse = await request(app)
    .post('/api/forum/topics')
    .set('Authorization', `Bearer ${user.token}`)
    .send({
      title: 'Sujet test',
      content: 'Premier message',
      category: 'general',
    });

  assert.equal(topicResponse.statusCode, 201);

  const topicId = topicResponse.body._id;

  const discussionPayload = '<script>alert(1)</script>\nBonjour';

  const createDiscussionResponse = await request(app)
    .post(`/api/forum/topics/${topicId}/discussions`)
    .set('Authorization', `Bearer ${user.token}`)
    .field('content', discussionPayload);

  assert.equal(createDiscussionResponse.statusCode, 201);
  assert.match(createDiscussionResponse.body.content, /&lt;script&gt;alert\(1\)&lt;\/script&gt;<br \/>Bonjour/);

  const discussionsResponse = await request(app).get(`/api/forum/topics/${topicId}/discussions`);

  assert.equal(discussionsResponse.statusCode, 200);

  const unsafeDiscussion = discussionsResponse.body.discussions.find(
    (discussion) => discussion.content.includes('alert(1)'),
  );

  assert.ok(unsafeDiscussion);
  assert.doesNotMatch(unsafeDiscussion.content, /<script>/);
  assert.match(unsafeDiscussion.content, /&lt;script&gt;/);
});

const account = async (username) => {
  const user = await User.create({ username, password: 'password123' });
  return { id: user._id, username, auth: 'Bearer ' + generateToken(user._id, user.role, 0) };
};
const topicsRoute = '/api/forum/topics';
const discussionRoute = (id) => '/api/forum/discussions/' + id;
const getSubject = async (id) => (await request(app).get(topicsRoute + '/' + id).expect(200)).body;
const makeTopic = async (owner, title = 'Sujet de classe') => (
  await request(app).post(topicsRoute).set('Authorization', owner.auth)
    .send({ title, content: 'Ouverture de la discussion' }).expect(201)
).body;
const addMessage = async (id, author, content, parentDiscussionId) => (
  await request(app).post(topicsRoute + '/' + id + '/discussions').set('Authorization', author.auth)
    .send({ content, parentDiscussionId }).expect(201)
).body;

test('opening, visible replies and public ordering survive soft deletion', async () => {
  const owner = await account('Alice');
  const first = await account('Bruno');
  const last = await account('Clara');
  const topic = await makeTopic(owner);
  assert.equal(topic.replyCount, 0);
  assert.equal(topic.lastDiscussion, null);
  assert.ok(topic.openingDiscussionId);
  assert.equal(topic.showOpeningContent, false);

  const firstReply = await addMessage(topic._id, first, 'Ma première réponse.');
  const otherTopic = await makeTopic(owner, 'Deuxième sujet');
  const lastReply = await addMessage(topic._id, last, 'Mon dernier avis.');
  let current = await getSubject(topic._id);
  assert.equal(current.replyCount, 2);
  assert.equal(current.lastDiscussion._id, lastReply._id);
  await request(app).delete(discussionRoute(lastReply._id)).set('Authorization', last.auth).expect(200);

  const list = (await request(app).get(topicsRoute).expect(200)).body.topics;
  assert.equal(list[0]._id, otherTopic._id);
  assert.equal(list[1].replyCount, 1);
  assert.equal(list[1].lastDiscussion.user.username, first.username);
  assert.equal(list[1].lastActivity, firstReply.createdAt);

  await request(app).put(discussionRoute(topic.openingDiscussionId)).set('Authorization', owner.auth)
    .send({ content: 'Une précision de départ.' }).expect(200);
  assert.equal((await getSubject(topic._id)).content, 'Une précision de départ.');
  await request(app).delete(discussionRoute(topic.openingDiscussionId)).set('Authorization', owner.auth).expect(200);
  current = await getSubject(topic._id);
  assert.equal(current.replyCount, 1);
  assert.equal(current.lastDiscussion.user.username, first.username);
  assert.equal(current.content, '');
  assert.equal(current.showOpeningContent, false);
  const updated = await request(app).put(topicsRoute + '/' + topic._id).set('Authorization', owner.auth)
    .send({ content: 'Copie du sujet modifiée après suppression' }).expect(200);
  assert.equal(updated.body.content, '');
  // Old tombstones can retain attachments on disk. A public reader must see only the tombstone.
  await Discussion.updateOne({ _id: topic.openingDiscussionId }, { $set: {
    attachments: [{ type: 'image', url: 'https://images.example.test/removed.png' }],
  } });
  const thread = (await request(app).get(topicsRoute + '/' + topic._id + '/discussions').expect(200)).body;
  const removed = thread.discussions.find((row) => row._id === topic.openingDiscussionId);
  assert.equal(removed.isDeleted, true);
  assert.equal(removed.content, '');
  assert.deepEqual(removed.attachments, []);
  assert.equal(thread.discussions.find((row) => row._id === firstReply._id).content, firstReply.content);

  await request(app).delete(discussionRoute(firstReply._id)).set('Authorization', first.auth).expect(200);
  current = await getSubject(topic._id);
  assert.equal(current.replyCount, 0);
  assert.equal(current.discussionCount, 0);
  assert.equal(current.lastDiscussion, null);
  const listed = (await request(app).get(topicsRoute).expect(200)).body.topics.find((row) => row._id === topic._id);
  assert.equal(listed.content, '');
  assert.equal(listed.lastDiscussion, null);
});

test('legacy topic retains its own author and opening even when the first reply is by someone else', async () => {
  const owner = await account('Daniel');
  const student = await account('Emilie');
  const topic = await Topic.create({ title: 'Sujet historique', content: 'Ouverture historique', user: owner.id });
  const reply = await addMessage(topic._id, student, 'Un avis indépendant');
  const nested = await addMessage(topic._id, owner, 'Une précision supplémentaire', reply._id);
  const current = await getSubject(topic._id);
  assert.equal(current.user.username, owner.username);
  assert.equal(current.showOpeningContent, true);
  assert.equal(current.openingDiscussionId, null);
  assert.equal(current.content, topic.content);
  assert.equal(current.replyCount, 2);
  assert.equal(current.lastDiscussion._id, nested._id);
  await request(app).put(topicsRoute + '/' + topic._id).set('Authorization', student.auth)
    .send({ content: 'Modification du sujet' }).expect(403);
  const updated = await request(app).put(topicsRoute + '/' + topic._id).set('Authorization', owner.auth)
    .send({ content: 'Ouverture modifiée' }).expect(200);
  assert.equal(updated.body.content, 'Ouverture modifiée');
  assert.equal((await Discussion.findById(reply._id)).content, 'Un avis indépendant');
  await request(app).delete(discussionRoute(nested._id)).set('Authorization', owner.auth).expect(200);
  assert.equal((await getSubject(topic._id)).lastDiscussion._id, reply._id);

  const copied = await Topic.create({ title: 'Ancien sujet avec copie', content: 'Texte commun', user: owner.id });
  const opening = await Discussion.create({ topic: copied._id, user: owner.id, content: copied.content });
  const copiedResult = await getSubject(copied._id);
  assert.equal(copiedResult.openingDiscussionId, String(opening._id));
  assert.equal(copiedResult.replyCount, 0);
  assert.equal(copiedResult.showOpeningContent, false);
});

test('forum avatars come exclusively from public profiles, including nested replies', async () => {
  const publicAuthor = await account('Farah');
  const hidden = await account('Gabriel');
  const url = 'https://images.example.test/farah.png';
  await Profile.create({
    user: publicAuthor.id, avatar: { url, cloudinaryPublicId: 'internal-id' },
    institution: 'Ecole confidentielle', settings: { privateProfile: false },
  });
  await Profile.create({
    user: hidden.id, avatar: { url: 'https://images.example.test/prive.png' },
    settings: { privateProfile: true, showEmail: true },
  });
  const topic = await makeTopic(publicAuthor);
  assert.equal(topic.user.avatarUrl, url);
  const reply = await addMessage(topic._id, hidden, 'Je propose une comparaison.');
  assert.equal(reply.user.avatarUrl, undefined);
  const nested = await addMessage(topic._id, publicAuthor, 'Merci pour la comparaison.', reply._id);
  assert.equal(nested.user.avatarUrl, url);
  assert.equal(nested.parentDiscussion.user.avatarUrl, undefined);
  const list = (await request(app).get(topicsRoute).expect(200)).body.topics[0];
  assert.equal(list.user.avatarUrl, url);
  assert.equal(list.lastDiscussion.user.avatarUrl, url);
  const thread = (await request(app).get(topicsRoute + '/' + topic._id + '/discussions?limit=999').expect(200)).body;
  assert.equal(thread.pagination.limit, 50);
  const rootReply = thread.discussions.find((row) => row._id === reply._id);
  assert.equal(rootReply.user.avatarUrl, undefined);
  assert.equal(rootReply.replies[0].user.avatarUrl, url);
  assert.doesNotMatch(JSON.stringify([list, thread]), /internal-id|Ecole confidentielle|prive\.png|privateProfile|showEmail/i);

  await User.deleteOne({ _id: publicAuthor.id });
  const orphaned = await getSubject(topic._id);
  assert.equal(orphaned.user, null);
  assert.equal(orphaned.lastDiscussion.user, null);
  assert.equal(orphaned.replyCount, 2);
  assert.equal(orphaned.showOpeningContent, false);
});

test('deleting or editing the author’s first independent legacy reply preserves the topic opening', async () => {
  const author = await account('Helene');
  const topic = await Topic.create({ title: 'Archives de la classe', content: 'Mon ancien sujet', user: author.id });
  const reply = await Discussion.create({ topic: topic._id, user: author.id, content: 'Une précision ultérieure' });
  assert.equal((await getSubject(topic._id)).showOpeningContent, true);
  await request(app).put(discussionRoute(reply._id)).set('Authorization', author.auth)
    .send({ content: 'Précision corrigée' }).expect(200);
  assert.equal((await Topic.findById(topic._id).lean()).openingDiscussionId, null);
  await request(app).delete(discussionRoute(reply._id)).set('Authorization', author.auth).expect(200);
  const old = await getSubject(topic._id);
  assert.equal(old.openingDiscussionId, null);
  assert.equal(old.showOpeningContent, true);
  assert.equal(old.content, 'Mon ancien sujet');
  assert.equal(old.replyCount, 0);
  assert.equal(old.lastDiscussion, null);

  const other = await Topic.create({ title: 'Archives sans édition', content: 'Seconde ouverture', user: author.id });
  const first = await Discussion.create({ topic: other._id, user: author.id, content: 'Une autre intervention' });
  await request(app).delete(discussionRoute(first._id)).set('Authorization', author.auth).expect(200);
  const listed = (await request(app).get(topicsRoute).expect(200)).body.topics.find((row) => row._id === String(other._id));
  assert.equal(listed.content, 'Seconde ouverture');
  assert.equal(listed.showOpeningContent, true);
  assert.equal(listed.openingDiscussionId, null);
});

test('all depths appear under their paginated root with the actual parent author', async () => {
  const a = await account('Ines');
  const b = await account('Jules');
  const c = await account('Katia');
  const topic = await makeTopic(a);
  const root = await addMessage(topic._id, b, 'Réponse de Jules');
  const child = await addMessage(topic._id, c, 'Réponse de Katia à Jules', root._id);
  const grandchild = await addMessage(topic._id, a, 'Réponse d’Ines à Katia', child._id);
  assert.equal(grandchild.replyToUser.username, c.username);

  const endpoint = topicsRoute + '/' + topic._id + '/discussions?limit=1&page=2';
  let page = (await request(app).get(endpoint).expect(200)).body;
  assert.equal(page.pagination.total, 2);
  assert.equal(page.discussions.length, 1);
  assert.equal(page.discussions[0]._id, root._id);
  assert.deepEqual(page.discussions[0].replies.map((row) => row._id), [child._id, grandchild._id]);
  assert.equal(page.discussions[0].replies[0].replyToUser.username, b.username);
  assert.equal(page.discussions[0].replies[1].parentDiscussion, child._id);
  assert.equal(page.discussions[0].replies[1].replyToUser.username, c.username);
  assert.equal((await getSubject(topic._id)).replyCount, 3);

  await request(app).delete(discussionRoute(child._id)).set('Authorization', c.auth).expect(200);
  page = (await request(app).get(endpoint).expect(200)).body;
  assert.equal(page.discussions[0].replies[0].isDeleted, true);
  assert.equal(page.discussions[0].replies[1].replyToUser, null);
  assert.equal(page.discussions[0].replies[1].parentDiscussion, child._id);
  const visible = await getSubject(topic._id);
  assert.equal(visible.replyCount, 2);
  assert.equal(visible.lastDiscussion._id, grandchild._id);
});
