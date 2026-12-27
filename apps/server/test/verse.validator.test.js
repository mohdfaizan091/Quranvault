import test from 'node:test';
import assert from 'node:assert/strict';
import { saveVerseSchema } from '../src/validators/verse.validator.js';

test('saveVerse rejects an ayat beyond the selected surah length', () => {
  const result = saveVerseSchema.safeParse({ surah: 1, ayat: 8 });
  assert.equal(result.success, false);
  assert.equal(result.error.flatten().fieldErrors.ayat[0], 'Ayat must be between 1 and 7 for this surah');
});

test('saveVerse accepts the final ayat of a surah', () => {
  assert.equal(saveVerseSchema.safeParse({ surah: 2, ayat: 286 }).success, true);
});
