import type { NextFunction, Request, Response } from 'express'
import { HttpError } from '../utils/httpError.js'

export function notFoundHandler(
  _req: Request,
  _res: Response,
  next: NextFunction,
) {
  next(new HttpError(404, 'Route not found'))
}
