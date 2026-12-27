import { z } from 'zod';
import { SURAH_COUNT, TAG_MAX_COUNT, TAG_MAX_LENGTH, getAyatCount } from '../../../../packages/shared/src/index.js';

const tags = z.array(z.string().trim().min(1).max(TAG_MAX_LENGTH)).max(TAG_MAX_COUNT);

export const saveVerseSchema = z.object({
  surah: z.number().int().min(1).max(SURAH_COUNT), ayat: z.number().int().min(1),
  personalLesson: z.string().max(5000).optional(), tags: tags.optional()
}).strict().superRefine(({ surah, ayat }, context) => {
  if (ayat > getAyatCount(surah)) context.addIssue({ code: 'custom', path: ['ayat'], message: `Ayat must be between 1 and ${getAyatCount(surah)} for this surah` });
});

export const updateVerseSchema = z.object({
  personalLesson: z.string().max(5000).optional(), tags: tags.optional()
}).strict().refine((data) => Object.keys(data).length > 0, 'At least one editable field is required');
