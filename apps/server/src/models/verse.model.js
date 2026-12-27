import mongoose from 'mongoose';

const verseSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  surah: { type: Number, required: true },
  surahName: { type: String },
  surahNameArabic: { type: String },
  ayat: { type: Number, required: true },
  translation: { type: String, required: true },
  source: {
    provider: { type: String, required: true },
    translationKey: { type: String, required: true },
    translationName: { type: String, required: true },
    version: String,
    sourceUrl: String,
    fetchedAt: { type: Date, required: true },
  },
  aiContext: { type: {
    literal: String,
    historical: String,
    modernRelevance: String
  }, default: null },
  personalLesson: { type: String, default: '' },
  tags: [{ type: String }],
  isDeleted: { type: Boolean, default: false },
  deletedAt: { type: Date, default: null },
  lessonHistory: [{ value: { type: String, required: true }, changedAt: { type: Date, required: true } }],
}, { timestamps: true });

verseSchema.index({ userId: 1, createdAt: -1 });
verseSchema.index({ userId: 1, tags: 1 });
verseSchema.index({ userId: 1, surah: 1, ayat: 1 }, { unique: true, partialFilterExpression: { isDeleted: false } });

export default mongoose.model('Verse', verseSchema);
