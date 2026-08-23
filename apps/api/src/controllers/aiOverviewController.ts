import type { Request, Response } from 'express'
import { validateRepositoryParams } from '../utils/validateRepositoryParams.js'
import { getRepositoryAnalysisData } from '../services/analysisDataService.js'
import {
  analyzeRepository,
  findReadmeContent,
} from '../analysis/analyzeRepository.js'
import { analyzeRepositoryWithAi } from '../ai/analyzeRepositoryWithAi.js'

export async function getRepositoryAiOverview(req: Request, res: Response) {
  const { owner, repo } = validateRepositoryParams(req.params)

  const { repository, tree, fileContents, projectRoot } =
    await getRepositoryAnalysisData(owner, repo)
  const analysis = analyzeRepository({
    repository,
    tree,
    fileContents,
    projectRoot,
  })

  const overview = await analyzeRepositoryWithAi(
    analysis,
    findReadmeContent(fileContents),
  )

  res.json({
    success: true,
    data: overview,
  })
}
