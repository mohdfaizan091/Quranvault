import Verse from '../models/verse.model.js';
import { normalizeTags, PAGE_DEFAULT_LIMIT, PAGE_MAX_LIMIT } from '../../../../packages/shared/src/index.js';

export const createVerse = async (userId, data) => {
  try { return await Verse.create({ ...data, tags: normalizeTags(data.tags), userId }); }
  catch (error) { if (error.code === 11000) error.statusCode = 409; throw error; }
};

export const findVerses = async (userId, options = {}) => {
  const page = Math.max(1, Number.parseInt(options.page, 10) || 1);
  const limit = Math.min(PAGE_MAX_LIMIT, Math.max(1, Number.parseInt(options.limit, 10) || PAGE_DEFAULT_LIMIT));
  const filter = { userId, isDeleted: false };
  if (options.tag) filter.tags = options.tag.trim().toLowerCase();
  if (options.surah) filter.surah = Number(options.surah);
  const [items, total] = await Promise.all([Verse.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit), Verse.countDocuments(filter)]);
  return { items, meta: { page, limit, total, pages: Math.ceil(total / limit) } };
};

export const findVerseById = (userId, id) =>
  Verse.findOne({ _id: id, userId, isDeleted: false });

export const updateVerseById = async (userId, id, data) => {
  const update = {};
  if (typeof data.personalLesson === 'string') update.personalLesson = data.personalLesson;
  if (Array.isArray(data.tags)) update.tags = normalizeTags(data.tags);
  if (Object.hasOwn(update, 'personalLesson')) {
    const current = await Verse.findOne({ _id: id, userId, isDeleted: false }).select('personalLesson');
    if (!current) return null;
    if (current.personalLesson !== update.personalLesson) update.$push = { lessonHistory: { value: current.personalLesson, changedAt: new Date() } };
  }
  return Verse.findOneAndUpdate({ _id: id, userId, isDeleted: false }, update, { new: true });
};

export const softDeleteVerse = (userId, id) =>
  Verse.findOneAndUpdate({ _id: id, userId, isDeleted: false }, { isDeleted: true, deletedAt: new Date() }, { new: true });

export const restoreVerse = (userId, id) =>
  Verse.findOneAndUpdate({ _id: id, userId, isDeleted: true }, { isDeleted: false, deletedAt: null }, { new: true });

export const purgeDeletedVerses = (before = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)) =>
  Verse.deleteMany({ isDeleted: true, deletedAt: { $lt: before } });

export const findRelatedVerses = async (userId, id) => {
  const verse = await findVerseById(userId, id);
  if (!verse) return [];
  return Verse.find({ userId, isDeleted: false, _id: { $ne: id }, tags: { $in: verse.tags } }).sort({ createdAt: -1 }).limit(20);
};
