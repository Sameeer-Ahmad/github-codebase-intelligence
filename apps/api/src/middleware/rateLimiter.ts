import type { NextFunction, Request, Response } from 'express'
import { HttpError } from '../utils/httpError.js'

interface RateLimiterOptions {
  windowMs: number
  max: number
  message?: string
}

interface RateLimitEntry {
  count: number
  resetAt: number
}

export type RateLimiterMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction,
) => void

export function createRateLimiter(
  options: RateLimiterOptions,
): RateLimiterMiddleware {
  const {
    windowMs,
    max,
    message = 'Too many requests. Please try again later.',
  } = options
  const hits = new Map<string, RateLimitEntry>()

  const sweepInterval = setInterval(() => {
    const now = Date.now()
    for (const [key, entry] of hits) {
      if (entry.resetAt <= now) {
        hits.delete(key)
      }
    }
  }, windowMs)
  sweepInterval.unref?.()

  function middleware(req: Request, _res: Response, next: NextFunction) {
    const key = req.ip ?? 'unknown'
    const now = Date.now()

    const existing = hits.get(key)

    if (!existing || existing.resetAt <= now) {
      hits.set(key, { count: 1, resetAt: now + windowMs })
      next()
      return
    }

    if (existing.count >= max) {
      next(new HttpError(429, message))
      return
    }

    existing.count += 1
    next()
  }

  return middleware
}

export const aiRateLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 10,
  message: 'Too many AI analysis requests. Please try again later.',
})
