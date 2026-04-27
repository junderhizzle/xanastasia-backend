import type { FastifyRequest, FastifyReply } from 'fastify'

declare module '@fastify/session' {
  interface FastifySessionObject {
    accountId?: string
    username?: string
    adminId?: string
  }
}

export async function requirePlayerAuth(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  if (!request.session.accountId) {
    await reply.code(401).send({ error: 'Authentication required', code: 'UNAUTHORIZED' })
  }
}

export async function requireAdminAuth(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  if (!request.session.adminId) {
    await reply.code(401).send({ error: 'Authentication required', code: 'UNAUTHORIZED' })
  }
}

export function destroySession(request: FastifyRequest): Promise<void> {
  return new Promise((resolve, reject) => {
    request.session.destroy((err: unknown) => {
      if (err instanceof Error) reject(err)
      else resolve()
    })
  })
}
