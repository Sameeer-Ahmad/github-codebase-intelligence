import { Router } from 'express'
import { repositoriesRouter } from './repositories.js'

export const v1Router = Router()

v1Router.use('/repositories', repositoriesRouter)
