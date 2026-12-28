import { z } from 'zod';

export const objectIdParamsSchema = z.object({ id: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid resource id') }).strict();
export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  tag: z.string().trim().min(1).max(40).optional(),
  surah: z.coerce.number().int().min(1).max(114).optional(),
}).strict();
