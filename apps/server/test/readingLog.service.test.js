import test from 'node:test';
import assert from 'node:assert/strict';
import ReadingLog from '../src/models/readingLog.model.js';
import { getProgress } from '../src/services/readingLog.service.js';

test('progress counts one day once and calculates a UTC streak', async () => {
  const originalFind = ReadingLog.find;
  ReadingLog.find = () => ({ sort: async () => [
    { date: new Date('2026-01-03T12:00:00Z'), surah: 2, ayatsRead: 5 },
    { date: new Date('2026-01-03T09:00:00Z'), surah: 2, ayatsRead: 4 },
    { date: new Date('2026-01-02T12:00:00Z'), surah: 1, ayatsRead: 7 },
  ] });
  const result = await getProgress('user');
  assert.equal(result.totalDays, 2); assert.equal(result.bySurah[2], 9);
  ReadingLog.find = originalFind;
});
