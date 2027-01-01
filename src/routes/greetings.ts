import type { FastifyInstance } from 'fastify'

const schema = {
  params: {
    type: 'object',
    required: ['name'],
    properties: { name: { type: 'string', minLength: 1, maxLength: 50 } },
  },
  response: {
    200: {
      type: 'object',
      required: ['message'],
      properties: { message: { type: 'string' } },
    },
  },
}

export async function greetings(app: FastifyInstance) {
  app.get<{ Params: { name: string } }>('/:name', { schema }, async (request) => ({
    message: `Hello, ${request.params.name}!`,
  }))
}
