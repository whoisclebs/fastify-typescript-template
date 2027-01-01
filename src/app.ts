import compress from '@fastify/compress'
import cors from '@fastify/cors'
import helmet from '@fastify/helmet'
import rateLimit from '@fastify/rate-limit'
import Fastify, { type FastifyInstance } from 'fastify'
import type { Env } from './env.ts'
import { greetings } from './routes/greetings.ts'

/** Builds the whole API without opening a port, so tests can call it with `inject`. */
export async function buildApp(env: Env): Promise<FastifyInstance> {
  const app = Fastify({ logger: { level: env.LOG_LEVEL } })

  await app.register(helmet)
  await app.register(cors, { origin: env.CORS_ORIGINS })
  await app.register(rateLimit, { max: env.RATE_LIMIT_MAX, timeWindow: env.RATE_LIMIT_WINDOW_MS })
  await app.register(compress)

  app.get('/health', { config: { rateLimit: false } }, async () => ({ status: 'ok' }))
  await app.register(greetings, { prefix: '/greetings' })

  return app
}
