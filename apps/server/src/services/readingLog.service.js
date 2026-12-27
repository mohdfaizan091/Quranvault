import ReadingLog from '../models/readingLog.model.js';

const dayKey = (value) => new Date(value).toISOString().slice(0, 10);
const startOfUtcDay = (value) => new Date(`${dayKey(value)}T00:00:00.000Z`);

export const logReading = async (userId, data) => {
  const date = startOfUtcDay(data.date || new Date());
  return ReadingLog.findOneAndUpdate(
    { userId, surah: data.surah, date },
    { $set: { ayatsRead: data.ayatsRead, date } },
    { new: true, upsert: true, setDefaultsOnInsert: true },
  );
};

export const getProgress = async (userId) => {
  const logs = await ReadingLog.find({ userId }).sort({ date: -1 });
  const days = [...new Set(logs.map((log) => dayKey(log.date)))];
  let streak = 0;
  let cursor = startOfUtcDay(new Date());
  if (days[0] && days[0] !== dayKey(cursor)) cursor.setUTCDate(cursor.getUTCDate() - 1);
  while (days.includes(dayKey(cursor))) { streak += 1; cursor.setUTCDate(cursor.getUTCDate() - 1); }
  const bySurah = logs.reduce((result, log) => {
    result[log.surah] = (result[log.surah] || 0) + log.ayatsRead;
    return result;
  }, {});
  return { streak, totalDays: days.length, bySurah, recent: logs.slice(0, 20) };
};
