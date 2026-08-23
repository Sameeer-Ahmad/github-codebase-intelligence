import { Router } from 'express'
import { getRepository } from '../../controllers/repositoryController.js'
import { getRepositoryAnalysis } from '../../controllers/analysisController.js'

export const repositoriesRouter = Router()

repositoriesRouter.get('/:owner/:repo', getRepository)
repositoriesRouter.get('/:owner/:repo/analysis', getRepositoryAnalysis)
