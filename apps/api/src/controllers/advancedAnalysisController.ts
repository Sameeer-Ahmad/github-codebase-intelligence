import type { Request, Response } from 'express'
import { validateRepositoryParams } from '../utils/validateRepositoryParams.js'
import { getRepositoryAnalysisData } from '../services/analysisDataService.js'
import {
  analyzeRepository,
  findReadmeContent,
} from '../analysis/analyzeRepository.js'
import { selectSourceFilesForInspection } from '../ai/selectSourceFilesForInspection.js'
import { getSourceFileContents } from '../services/sourceCodeService.js'
import { analyzeRepositoryAdvanced } from '../ai/analyzeRepositoryAdvanced.js'

export async function getRepositoryAdvancedAnalysis(
  req: Request,
  res: Response,
) {
  const { owner, repo } = validateRepositoryParams(req.params)

  const { repository, tree, fileContents, projectRoot } =
    await getRepositoryAnalysisData(owner, repo)
  const analysis = analyzeRepository({
    repository,
    tree,
    fileContents,
    projectRoot,
  })

  const selectedPaths = selectSourceFilesForInspection(analysis.importantFiles)
  const sourceFiles = await getSourceFileContents(
    owner,
    repo,
    repository.defaultBranch,
    selectedPaths,
  )

  const advancedAnalysis = await analyzeRepositoryAdvanced(
    analysis,
    findReadmeContent(fileContents),
    sourceFiles,
  )

  res.json({
    success: true,
    data: advancedAnalysis,
  })
}
