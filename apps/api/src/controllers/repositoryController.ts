import type { Request, Response } from 'express'
import { validateRepositoryParams } from '../utils/validateRepositoryParams.js'
import { getRepositoryWithTree } from '../services/repositoryService.js'

export async function getRepository(req: Request, res: Response) {
  const { owner, repo } = validateRepositoryParams(req.params)

  const { repository, tree } = await getRepositoryWithTree(owner, repo)

  res.json({
    success: true,
    data: { repository, tree },
  })
}
