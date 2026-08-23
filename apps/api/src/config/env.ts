import { z } from 'zod'

const envSchema = z.object({
  PORT: z.coerce.number().default(3001),
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  GITHUB_API_BASE_URL: z.string().url().default('https://api.github.com'),
  GITHUB_RAW_BASE_URL: z
    .string()
    .url()
    .default('https://raw.githubusercontent.com'),
  ALLOWED_ORIGINS: z.string().default(''),
  GITHUB_TOKEN: z.string().optional(),
  GEMINI_API_KEY: z.string().optional(),
  GEMINI_MODEL: z.string().default('gemini-3.6-flash'),
})

export const env = envSchema.parse(process.env)
