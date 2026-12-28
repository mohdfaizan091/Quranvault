import mongoose from 'mongoose';

const sectionSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true }, name: { type: String, required: true, trim: true, maxlength: 120 },
  icon: { type: String, maxlength: 40 }, color: { type: String, maxlength: 20 }, parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Section', default: null },
  order: { type: Number, default: 0 }, isSystem: { type: Boolean, default: false }, isDeleted: { type: Boolean, default: false }, schemaVersion: { type: Number, default: 1 },
}, { timestamps: true });
sectionSchema.index({ userId: 1, parentId: 1, order: 1 });
export default mongoose.model('Section', sectionSchema);
