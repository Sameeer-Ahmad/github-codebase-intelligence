import { Router } from 'express'
import { getRepository } from '../../controllers/repositoryController.js'

export const repositoriesRouter = Router()

repositoriesRouter.get('/:owner/:repo', getRepository)
