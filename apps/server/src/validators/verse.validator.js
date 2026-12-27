import { z } from 'zod';
import { SURAH_COUNT, TAG_MAX_COUNT, TAG_MAX_LENGTH } from '../../../../packages/shared/src/index.js';

const tags = z.array(z.string().trim().min(1).max(TAG_MAX_LENGTH)).max(TAG_MAX_COUNT);

export const saveVerseSchema = z.object({
  surah: z.number().int().min(1).max(SURAH_COUNT), ayat: z.number().int().min(1),
  personalLesson: z.string().max(5000).optional(), tags: tags.optional()
}).strict();

export const updateVerseSchema = z.object({
  personalLesson: z.string().max(5000).optional(), tags: tags.optional()
}).strict().refine((data) => Object.keys(data).length > 0, 'At least one editable field is required');
