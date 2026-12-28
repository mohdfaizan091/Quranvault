import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/database.js';
import Verse from '../models/verse.model.js';
import Entry from '../models/entry.model.js';
import Bookmark from '../models/bookmark.model.js';

const dryRun = process.argv.includes('--dry-run');
await connectDB();
const verses = await Verse.find({}).lean();
let createdEntries = 0; let createdBookmarks = 0;
for (const verse of verses) {
  const entry = { userId: verse.userId, kind: 'reflection', title: `${verse.surahName} ${verse.surah}:${verse.ayat}`, body: verse.personalLesson || '', tags: verse.tags, verseRefs: [{ surah: verse.surah, ayatFrom: verse.ayat }], status: verse.personalLesson ? 'filed' : 'inbox', legacyVerseId: verse._id };
  if (!(await Entry.exists({ legacyVerseId: verse._id }))) { createdEntries += 1; if (!dryRun) await Entry.create(entry); }
  if (!(await Bookmark.exists({ legacyVerseId: verse._id }))) { createdBookmarks += 1; if (!dryRun) await Bookmark.create({ userId: verse.userId, surah: verse.surah, ayat: verse.ayat, legacyVerseId: verse._id }); }
}
console.log(JSON.stringify({ dryRun, scanned: verses.length, createdEntries, createdBookmarks }));
await mongoose.disconnect();
