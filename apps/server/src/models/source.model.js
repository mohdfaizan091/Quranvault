import mongoose from 'mongoose';
const sourceSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true }, type: { type: String, required: true }, title: { type: String, required: true, trim: true, maxlength: 300 },
  author: { type: String, maxlength: 200 }, url: { type: String, maxlength: 2000 }, date: Date, notes: { type: String, maxlength: 5000 }, isDeleted: { type: Boolean, default: false }, schemaVersion: { type: Number, default: 1 },
}, { timestamps: true });
sourceSchema.index({ userId: 1, title: 1 });
export default mongoose.model('Source', sourceSchema);
