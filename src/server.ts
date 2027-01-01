import { buildApp } from './app.ts'
import { readEnv } from './env.ts'

const env = readEnv()
const app = await buildApp(env)

// `close` waits for open requests before the process ends.
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => void app.close())
}

await app.listen({ host: env.HOST, port: env.PORT })
