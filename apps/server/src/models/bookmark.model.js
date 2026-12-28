import mongoose from 'mongoose';
const bookmarkSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true }, surah: { type: Number, required: true }, ayat: { type: Number, required: true }, color: { type: String, maxlength: 20 }, legacyVerseId: { type: mongoose.Schema.Types.ObjectId, unique: true, sparse: true }, schemaVersion: { type: Number, default: 1 },
}, { timestamps: true });
bookmarkSchema.index({ userId: 1, surah: 1, ayat: 1 }, { unique: true });
export default mongoose.model('Bookmark', bookmarkSchema);
