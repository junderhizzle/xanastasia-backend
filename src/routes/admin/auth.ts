import type { FastifyPluginAsync } from 'fastify'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import { eq } from 'drizzle-orm'
import { db } from '../../db/index'
import { adminAccounts } from '../../db/schema/accounts'
import { apiError } from '../../lib/errors'
import { requireAdminAuth, destroySession } from '../../lib/session'

const loginBody = z.object({
  username: z.string(),
  password: z.string(),
})

const adminAuthRoutes: FastifyPluginAsync = async (app) => {

  // POST /admin/auth/login
  app.post('/login', async (request, reply) => {
    const parsed = loginBody.safeParse(request.body)
    if (!parsed.success) {
      return reply.code(422).send(apiError('Validation error', 'VALIDATION_ERROR'))
    }
    const { username, password } = parsed.data

    const [admin] = await db
      .select()
      .from(adminAccounts)
      .where(eq(adminAccounts.username, username))

    if (!admin) {
      return reply.code(401).send(apiError('Invalid credentials', 'INVALID_CREDENTIALS'))
    }

    const valid = await bcrypt.compare(password, admin.passwordHash)
    if (!valid) {
      return reply.code(401).send(apiError('Invalid credentials', 'INVALID_CREDENTIALS'))
    }

    request.session.adminId = admin.id
    request.session.username = admin.username

    return { username: admin.username, role: 'admin' }
  })

  // POST /admin/auth/logout
  app.post('/logout', { preHandler: requireAdminAuth }, async (request, reply) => {
    await destroySession(request)
    return reply.code(204).send()
  })

  // GET /admin/auth/me
  app.get('/me', { preHandler: requireAdminAuth }, async (request) => {
    return { username: request.session.username, role: 'admin' }
  })

}

export default adminAuthRoutes
