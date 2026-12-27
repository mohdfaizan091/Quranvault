import { z } from 'zod';
import { SURAH_COUNT } from '../../../../packages/shared/src/index.js';
export const readingLogSchema = z.object({
  surah: z.number().int().min(1).max(SURAH_COUNT), ayatsRead: z.number().int().min(1),
  date: z.string().datetime().optional(),
}).strict();
