import test, { after, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import Verse from '../src/models/verse.model.js';

let mongo; let app;
const testAuth = (req, res, next) => { const userId = req.get('x-test-user'); req.auth = () => userId ? { isAuthenticated: true, userId } : { isAuthenticated: false }; next(); };
const source = { provider: 'fixture', translationKey: 'fixture', translationName: 'Fixture', fetchedAt: new Date() };

before(async () => { mongo = await MongoMemoryServer.create(); await mongoose.connect(mongo.getUri()); app = createApp({ authMiddleware: testAuth }); });
beforeEach(async () => { await Verse.deleteMany({}); });
after(async () => { await mongoose.disconnect(); await mongo.stop(); });

test('requires authentication for private routes', async () => {
  const response = await request(app).get('/api/v1/verses');
  assert.equal(response.status, 401); assert.equal(response.body.error.code, 'UNAUTHORIZED');
});

test('never returns one user’s verse to another user', async () => {
  const verse = await Verse.create({ userId: 'user_a', surah: 1, ayat: 1, surahName: 'Al-Fatihah', translation: 'Fixture text', source, tags: [] });
  const list = await request(app).get('/api/v1/verses').set('x-test-user', 'user_b');
  const read = await request(app).get(`/api/v1/verses/${verse.id}`).set('x-test-user', 'user_b');
  assert.equal(list.status, 200); assert.equal(list.body.data.meta.total, 0); assert.equal(read.status, 404);
});

test('rejects invalid resource ids before Mongoose executes a query', async () => {
  const response = await request(app).get('/api/v1/verses/not-an-id').set('x-test-user', 'user_a');
  assert.equal(response.status, 400); assert.equal(response.body.error.code, 'VALIDATION_ERROR');
});

test('returns a consistent JSON response for unknown API routes', async () => {
  const response = await request(app).get('/api/v1/missing').set('x-test-user', 'user_a');
  assert.equal(response.status, 404); assert.equal(response.body.error.code, 'NOT_FOUND');
});

test('updates, soft-deletes, and restores only the owner’s verse', async () => {
  const verse = await Verse.create({ userId: 'user_a', surah: 2, ayat: 1, surahName: 'Al-Baqarah', translation: 'Fixture text', source, tags: ['hope'], personalLesson: 'Original' });
  const update = await request(app).put(`/api/v1/verses/${verse.id}`).set('x-test-user', 'user_a').send({ personalLesson: 'Updated', tags: ['Patience', 'hope'] });
  assert.equal(update.status, 200); assert.deepEqual(update.body.data.tags, ['patience', 'hope']);
  const forbidden = await request(app).delete(`/api/v1/verses/${verse.id}`).set('x-test-user', 'user_b');
  assert.equal(forbidden.status, 404);
  const deleted = await request(app).delete(`/api/v1/verses/${verse.id}`).set('x-test-user', 'user_a');
  assert.equal(deleted.status, 200);
  const hidden = await request(app).get(`/api/v1/verses/${verse.id}`).set('x-test-user', 'user_a');
  assert.equal(hidden.status, 404);
  const restored = await request(app).post(`/api/v1/verses/${verse.id}/restore`).set('x-test-user', 'user_a');
  assert.equal(restored.status, 200); assert.equal(restored.body.data.personalLesson, 'Updated');
});

test('filters by tag and only returns related verses from the same user', async () => {
  const first = await Verse.create({ userId: 'user_a', surah: 2, ayat: 2, surahName: 'Al-Baqarah', translation: 'First', source, tags: ['mercy'] });
  await Verse.create({ userId: 'user_a', surah: 2, ayat: 3, surahName: 'Al-Baqarah', translation: 'Second', source, tags: ['mercy'] });
  await Verse.create({ userId: 'user_b', surah: 2, ayat: 4, surahName: 'Al-Baqarah', translation: 'Private', source, tags: ['mercy'] });
  const tagged = await request(app).get('/api/v1/verses?tag=mercy').set('x-test-user', 'user_a');
  const related = await request(app).get(`/api/v1/verses/${first.id}/related`).set('x-test-user', 'user_a');
  assert.equal(tagged.body.data.meta.total, 2); assert.equal(related.body.data.length, 1);
});
