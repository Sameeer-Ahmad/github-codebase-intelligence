import { z } from 'zod'
import { HttpError } from './httpError.js'

const repositoryParamsSchema = z.object({
  owner: z.string().regex(/^[a-zA-Z0-9-]+$/, 'Invalid owner'),
  repo: z.string().regex(/^[\w.-]+$/, 'Invalid repository name'),
})

export function validateRepositoryParams(params: unknown) {
  const parseResult = repositoryParamsSchema.safeParse(params)

  if (!parseResult.success) {
    throw new HttpError(400, 'Invalid owner or repository name')
  }

  return parseResult.data
}
