import type { Request, Response } from 'express'
import { validateRepositoryParams } from '../utils/validateRepositoryParams.js'
import { getRepositoryAnalysisData } from '../services/analysisDataService.js'
import { analyzeRepository } from '../analysis/analyzeRepository.js'

export async function getRepositoryAnalysis(req: Request, res: Response) {
  const { owner, repo } = validateRepositoryParams(req.params)

  const { repository, tree, fileContents, projectRoot } =
    await getRepositoryAnalysisData(owner, repo)
  const analysis = analyzeRepository({
    repository,
    tree,
    fileContents,
    projectRoot,
  })

  res.json({
    success: true,
    data: analysis,
  })
}
