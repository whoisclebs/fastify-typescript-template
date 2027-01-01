import assert from 'node:assert/strict'
import { type TestContext, test } from 'node:test'
import { buildApp } from './app.ts'
import { readEnv } from './env.ts'

async function start(t: TestContext, env: NodeJS.ProcessEnv = {}) {
  const app = await buildApp(readEnv({ LOG_LEVEL: 'silent', ...env }))
  t.after(() => app.close())
  return app
}

test('answers the health check', async (t) => {
  const app = await start(t)
  const response = await app.inject('/health')
  assert.equal(response.statusCode, 200)
  assert.deepEqual(response.json(), { status: 'ok' })
  assert.ok(response.headers['content-security-policy'])
})

test('greets and validates the name', async (t) => {
  const app = await start(t)
  assert.deepEqual((await app.inject('/greetings/Ada')).json(), { message: 'Hello, Ada!' })
  assert.equal((await app.inject(`/greetings/${'a'.repeat(51)}`)).statusCode, 400)
})

test('limits the requests of a client', async (t) => {
  const app = await start(t, { RATE_LIMIT_MAX: '1' })
  assert.equal((await app.inject('/greetings/Ada')).statusCode, 200)
  assert.equal((await app.inject('/greetings/Ada')).statusCode, 429)
  assert.equal((await app.inject('/health')).statusCode, 200)
})

test('allows only the configured origins', async (t) => {
  const app = await start(t, { CORS_ORIGINS: 'https://app.example.com' })
  const from = async (origin: string) =>
    (await app.inject({ url: '/health', headers: { origin } })).headers[
      'access-control-allow-origin'
    ]
  assert.equal(await from('https://app.example.com'), 'https://app.example.com')
  assert.equal(await from('https://evil.example.com'), undefined)
})

test('names the invalid variable', () => {
  assert.throws(() => readEnv({ PORT: 'abc' }), /PORT/)
})
