import test from 'node:test';
import assert from 'node:assert/strict';
import Verse from '../src/models/verse.model.js';
import { createVerse } from '../src/services/verse.service.js';

test('createVerse normalizes tag values', async () => {
  const originalCreate = Verse.create;
  Verse.create = async (value) => value;
  const verse = await createVerse('user_1', { tags: [' Hope ', 'hope', 'Mercy'] });
  assert.deepEqual(verse.tags, ['hope', 'mercy']);
  Verse.create = originalCreate;
});
