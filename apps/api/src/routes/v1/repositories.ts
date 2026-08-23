import { Router } from 'express'
import { getRepository } from '../../controllers/repositoryController.js'
import { getRepositoryAnalysis } from '../../controllers/analysisController.js'
import { getRepositoryAiOverview } from '../../controllers/aiOverviewController.js'

export const repositoriesRouter = Router()

repositoriesRouter.get('/:owner/:repo', getRepository)
repositoriesRouter.get('/:owner/:repo/analysis', getRepositoryAnalysis)
repositoriesRouter.get('/:owner/:repo/ai-overview', getRepositoryAiOverview)
