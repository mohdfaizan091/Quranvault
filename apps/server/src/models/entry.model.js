import mongoose from 'mongoose';
const verseRefSchema = new mongoose.Schema({ surah: { type: Number, required: true }, ayatFrom: { type: Number, required: true }, ayatTo: Number }, { _id: false });
const entrySchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true }, sectionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Section', default: null },
  kind: { type: String, required: true }, title: { type: String, maxlength: 300 }, body: { type: String, default: '', maxlength: 50000 }, tags: [{ type: String }], verseRefs: [verseRefSchema],
  sourceIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Source' }], linkedEntryIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Entry' }], pinned: { type: Boolean, default: false }, status: { type: String, default: 'inbox' },
  legacyVerseId: { type: mongoose.Schema.Types.ObjectId, unique: true, sparse: true }, isDeleted: { type: Boolean, default: false }, schemaVersion: { type: Number, default: 1 },
}, { timestamps: true });
entrySchema.index({ userId: 1, sectionId: 1, updatedAt: -1 }); entrySchema.index({ title: 'text', body: 'text', tags: 'text' });
export default mongoose.model('Entry', entrySchema);
