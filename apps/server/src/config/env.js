import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  MONGODB_URI: z.string().url(),
  CLERK_SECRET_KEY: z.string().min(1),
  CLIENT_URL: z.string().min(1),
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).optional(),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  const fields = Object.keys(parsed.error.flatten().fieldErrors).join(', ');
  throw new Error(`Invalid server environment: ${fields}`);
}

export default parsed.data;
