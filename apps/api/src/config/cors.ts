import type { CorsOptions } from 'cors'
import { env } from './env.js'

const allowedOriginsInProduction = env.ALLOWED_ORIGINS.split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

export const corsOptions: CorsOptions = {
  origin(
    origin: string | undefined,
    callback: (err: Error | null, allow?: boolean) => void,
  ) {
    if (!origin) {
      callback(null, true)
      return
    }

    const isAllowed =
      env.NODE_ENV === 'production'
        ? allowedOriginsInProduction.includes(origin)
        : origin.startsWith('chrome-extension://')

    callback(isAllowed ? null : new Error('Not allowed by CORS'), isAllowed)
  },
}
