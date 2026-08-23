import express from 'express'
import cors from 'cors'
import { corsOptions } from './config/cors.js'
import { v1Router } from './routes/v1/index.js'
import { notFoundHandler } from './middleware/notFoundHandler.js'
import { errorHandler } from './middleware/errorHandler.js'

export function createApp() {
  const app = express()

  app.set('trust proxy', 1)

  app.use(cors(corsOptions))
  app.use(express.json())

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' })
  })

  app.use('/api/v1', v1Router)

  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}
