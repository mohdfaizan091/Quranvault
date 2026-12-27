import test from 'node:test';
import assert from 'node:assert/strict';
import Verse from '../src/models/verse.model.js';
import { saveVerse } from '../src/controllers/verse.controller.js';

test('saveVerse uses provider text unchanged and the authenticated user id', async () => {
  const originalFetch = global.fetch;
  const originalCreate = Verse.create;
  global.fetch = async () => ({ ok: true, json: async () => ({ code: 200, data: { text: 'Provider translation', surah: { englishName: 'Al-Fatihah', name: 'الفاتحة' } } }) });
  Verse.create = async (value) => ({ _id: 'verse_1', ...value });
  const response = { statusCode: 0, body: null, status(code) { this.statusCode = code; return this; }, json(body) { this.body = body; } };
  await saveVerse({ userId: 'user_mocked_auth', body: { surah: 1, ayat: 1, personalLesson: 'A lesson', tags: ['Guidance'] } }, response, (error) => { throw error; });
  assert.equal(response.statusCode, 201);
  assert.equal(response.body.data.userId, 'user_mocked_auth');
  assert.equal(response.body.data.translation, 'Provider translation');
  assert.deepEqual(response.body.data.tags, ['guidance']);
  global.fetch = originalFetch;
  Verse.create = originalCreate;
});
