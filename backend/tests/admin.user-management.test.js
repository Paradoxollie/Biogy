process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'biogy-test-secret';

const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');

const app = require('../app');
const connectDB = require('../config/db');
const User = require('../models/User');

let mongoServer;

const registerUser = async (username) => {
  const response = await request(app)
    .post('/api/auth/register')
    .send({
      username,
      password: 'password123',
    });

  return response.body;
};

const promoteToAdmin = async (userId) => {
  await User.findByIdAndUpdate(userId, { role: 'admin' });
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

test('admin can update a username through the admin API with a classroom-friendly full name', async () => {
  const adminUser = await registerUser('admin-user');
  const studentUser = await registerUser('student-user');

  await promoteToAdmin(adminUser._id);

  const response = await request(app)
    .put(`/api/admin/users/${studentUser._id}/username`)
    .set('Authorization', `Bearer ${adminUser.token}`)
    .send({ username: 'Marie Dupont' });

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.user.username, 'Marie Dupont');

  const storedUser = await User.findById(studentUser._id).select('username role');
  assert.equal(storedUser.username, 'Marie Dupont');
  assert.equal(storedUser.role, 'student');
});

test('admin username update rejects duplicates after trimming input', async () => {
  const adminUser = await registerUser('admin-user');
  const targetUser = await registerUser('target-user');
  await registerUser('existing-name');

  await promoteToAdmin(adminUser._id);

  const response = await request(app)
    .put(`/api/admin/users/${targetUser._id}/username`)
    .set('Authorization', `Bearer ${adminUser.token}`)
    .send({ username: '  existing-name  ' });

  assert.equal(response.statusCode, 400);
  assert.equal(response.body.message, 'Ce nom d\'utilisateur est déjà pris');
});

test('admin can update a role through the admin API', async () => {
  const adminUser = await registerUser('admin-user');
  const studentUser = await registerUser('student-user');

  await promoteToAdmin(adminUser._id);

  const response = await request(app)
    .put(`/api/admin/users/${studentUser._id}/role`)
    .set('Authorization', `Bearer ${adminUser.token}`)
    .send({ role: 'admin' });

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.user.role, 'admin');

  const storedUser = await User.findById(studentUser._id).select('role');
  assert.equal(storedUser.role, 'admin');
});

test('admin can reset a password without deleting the account', async () => {
  const adminUser = await registerUser('admin-user');
  const studentUser = await registerUser('student-user');

  await promoteToAdmin(adminUser._id);

  const resetResponse = await request(app)
    .post(`/api/admin/users/${studentUser._id}/reset-password`)
    .set('Authorization', `Bearer ${adminUser.token}`);

  assert.equal(resetResponse.statusCode, 200);
  assert.equal(resetResponse.body.user.username, 'student-user');
  assert.equal(resetResponse.body.user.mustChangePassword, true);
  assert.ok(resetResponse.body.temporaryPassword);

  const oldLoginResponse = await request(app)
    .post('/api/auth/login')
    .send({
      username: 'student-user',
      password: 'password123',
    });

  assert.equal(oldLoginResponse.statusCode, 401);

  const newLoginResponse = await request(app)
    .post('/api/auth/login')
    .send({
      username: 'student-user',
      password: resetResponse.body.temporaryPassword,
    });

  assert.equal(newLoginResponse.statusCode, 200);
  assert.equal(newLoginResponse.body.mustChangePassword, true);

  await request(app).get('/api/auth/profile').set('Authorization', `Bearer ${studentUser.token}`).expect(401);
  await request(app).post('/api/auth/change-password')
    .set('Authorization', `Bearer ${newLoginResponse.body.token}`)
    .send({ currentPassword: 'wrong-password', newPassword: 'Personal-password-2026' }).expect(400);
  const changed = await request(app).post('/api/auth/change-password')
    .set('Authorization', `Bearer ${newLoginResponse.body.token}`)
    .send({ currentPassword: resetResponse.body.temporaryPassword, newPassword: 'Personal-password-2026' }).expect(200);
  assert.equal(changed.body.user.mustChangePassword, false);
  await request(app).get('/api/auth/profile').set('Authorization', `Bearer ${newLoginResponse.body.token}`).expect(401);
  await request(app).get('/api/auth/profile').set('Authorization', `Bearer ${changed.body.user.token}`).expect(200);
});

test('a replacement code preserves the class and records, and only opens the password form', async () => {
  const teacher = await registerUser('profe-test');
  await promoteToAdmin(teacher._id);
  const pupil = (await request(app).post('/api/auth/join').send({ username: 'Ciel-41' }).expect(201)).body;
  const header = user => ({ Authorization: 'Bearer ' + user.token });
  const path = '/api/admin/users/' + pupil._id;
  const record = { 'course:s1-enzymes-voies': { marked: [0] } };
  await User.updateOne({ _id: pupil._id }, { studyRecords: record, studyGroup: 'T STL A' });
  const accounts = (await request(app).get('/api/admin/users').set(header(teacher)).expect(200)).body;
  const row = accounts.find(user => user._id === pupil._id);
  assert.equal(row.studyGroup, 'T STL A');
  assert.deepEqual(Object.keys(row).sort(), ['_id','createdAt','mustChangePassword','role','studyGroup','username']);
  await request(app).post(path + '/reset-password').set(header(pupil)).expect(403);
  const reset = (await request(app).post(path + '/reset-password').set(header(teacher)).expect(200)).body;
  assert.match(reset.temporaryPassword, /^[A-HJ-NP-Z2-9]{4}(-[A-HJ-NP-Z2-9]{4}){2}$/);
  await request(app).get('/api/progress/me').set(header(pupil)).expect(401);
  const password = reset.temporaryPassword.toLowerCase().replaceAll('-', '');
  const login = (await request(app).post('/api/auth/login').send({ username: 'ciel-41', password }).expect(200)).body;
  assert.equal(login.mustChangePassword, true);
  await request(app).get('/api/auth/profile').set(header(login)).expect(200);
  await request(app).get('/api/progress/me').set(header(login)).expect(403);
  await request(app).get('/api/social/profile').set(header(login)).expect(403);
  await request(app).post('/api/auth/change-password').set(header(login))
    .send({ currentPassword: password, newPassword: reset.temporaryPassword }).expect(400);
  const changed = (await request(app).post('/api/auth/change-password').set(header(login))
    .send({ currentPassword: password, newPassword: 'a-new-test-secret' }).expect(200)).body.user;
  assert.equal(changed.mustChangePassword, false);
  await request(app).get('/api/progress/me').set(header(login)).expect(401);
  const progress = (await request(app).get('/api/progress/me').set(header(changed)).expect(200)).body;
  assert.deepEqual(progress.records, record);
  assert.equal(progress.group, 'T STL A');
});

test('the teacher keeps their own access and a role change requires a new session', async () => {
  const teacher = await registerUser('profe-test');
  const pupil = await registerUser('Lime-41');
  await promoteToAdmin(teacher._id);
  const path = '/api/admin/users/' + teacher._id;
  const auth = { Authorization: 'Bearer ' + teacher.token };
  await request(app).post(path + '/reset-password').set(auth).expect(400);
  await request(app).put(path + '/role').set(auth).send({ role: 'student' }).expect(400);
  await request(app).delete(path).set(auth).expect(400);
  await request(app).put('/api/admin/users/' + pupil._id + '/role').set(auth).send({ role: 'admin' }).expect(200);
  await request(app).get('/api/admin/users').set('Authorization', 'Bearer ' + pupil.token).expect(401);
});

test('removing a pupil removes their profile, follow links and copies while keeping other pupils', async () => {
  const teacher = await registerUser('profe-test');
  const pupil = await registerUser('Perle-41');
  await promoteToAdmin(teacher._id);
  const Profile = require('../models/Profile');
  const LabSubmission = require('../models/LabSubmission');
  await Profile.create([{ user: teacher._id, following: [pupil._id] }, { user: pupil._id, followers: [teacher._id] }]);
  await LabSubmission.create([teacher, pupil].map(account => ({
    user: account._id, usernameSnapshot: account.username, activityId: 'exemple', activityTitle: 'Exemple', submissionHtml: '<p>Test</p>',
  })));
  const path = '/api/admin/users/' + pupil._id;
  await request(app).delete(path).set('Authorization', 'Bearer ' + teacher.token).expect(200);
  assert.equal(await User.countDocuments({ _id: pupil._id }), 0);
  assert.equal(await Profile.countDocuments({ user: pupil._id }), 0);
  assert.equal(await LabSubmission.countDocuments({ user: pupil._id }), 0);
  assert.equal((await Profile.findOne({ user: teacher._id })).following.length, 0);
  assert.equal(await LabSubmission.countDocuments({ user: teacher._id }), 1);
});

test('only approved projects appear in the gallery and another moderator cannot overwrite a decision', async () => {
  const author = await registerUser('volcan-22');
  const pupil = await registerUser('ciel-bleu');
  const teacher = await registerUser('profe-test');
  await promoteToAdmin(teacher._id);
  const adminHeader = { Authorization: 'Bearer ' + teacher.token };
  const pupilHeader = { Authorization: 'Bearer ' + pupil.token };
  const Post = require('../models/Post');
  const project = await Post.create({
    user: author._id, fileUrl: '/favicon.svg', fileType: 'image', caption: 'Exemple',
    cloudinaryPublicId: 'reference-de-test',
  });
  const path = '/api/posts/' + project.id;
  const adminPath = '/api/admin/posts/' + project.id;
  await request(app).post(path + '/like').set(pupilHeader).expect(404);
  await request(app).post(path + '/comment').set(pupilHeader).send({ text: 'Bonjour' }).expect(404);
  assert.equal((await request(app).get('/api/posts').expect(200)).body.length, 0);
  const mine = '/api/posts/mine';
  const self = { Authorization: 'Bearer ' + author.token };
  await request(app).get(mine).expect(401);
  assert.deepEqual((await request(app).get(mine).set(pupilHeader).expect(200)).body, []);
  const pending = (await request(app).get(mine).set(self).expect(200)).body[0];
  assert.equal(pending.status, 'pending');
  assert.equal(pending.fileUrl, undefined);
  const feedback = 'La légende donne l’unité de mesure.';
  await request(app).put(adminPath + '/approve').set(adminHeader).send({ feedback: 'a'.repeat(501) }).expect(400);
  await request(app).put(adminPath + '/approve').set(adminHeader).send({ feedback }).expect(200);
  const sent = await request(app).get(mine).set(self).expect(200);
  assert.match(sent.headers['cache-control'], /no-store/);
  assert.equal(sent.body[0].status, 'approved');
  assert.equal(sent.body[0].feedback, feedback);
  assert.equal(sent.body[0].moderatedBy, undefined);
  assert.equal(sent.body[0].cloudinaryPublicId, undefined);
  assert.deepEqual((await request(app).get(mine).set(pupilHeader).expect(200)).body, []);
  await request(app).put(adminPath + '/reject').set(adminHeader).expect(409);
  await request(app).delete(adminPath + '?pending=1').set(adminHeader).expect(409);
  const [result] = (await request(app).get('/api/posts').expect(200)).body;
  assert.equal(result.user.username, author.username);
  assert.equal(result.feedback, undefined);
  assert.equal(result.moderatedBy, undefined);
  assert.equal(result.cloudinaryPublicId, undefined);
  await request(app).post(path + '/like').set(pupilHeader).expect(200);
  await request(app).post(path + '/comment').set(pupilHeader).send({ text: 'a'.repeat(501) }).expect(400);
  const replies = await Promise.all(['Premier', 'Deuxième'].map(text =>
    request(app).post(path + '/comment').set(pupilHeader).send({ text }).expect(201)));
  assert.deepEqual(replies.map(r => r.body.comment.text), ['Premier', 'Deuxième']);
  assert.ok(replies.every(r => r.body.comment.user.username === pupil.username));
});
