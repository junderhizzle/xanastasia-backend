import type { FastifyPluginAsync } from 'fastify'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import { eq } from 'drizzle-orm'
import { db } from '../../db/index'
import { accounts } from '../../db/schema/accounts'
import { apiError } from '../../lib/errors'
import { requirePlayerAuth, destroySession } from '../../lib/session'

const registerBody = z.object({
  username: z.string()
    .min(3, 'Username must be at least 3 characters')
    .max(32, 'Username must be 32 characters or fewer')
    .regex(/^[a-zA-Z0-9_]+$/, 'Username may only contain letters, numbers, and underscores'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must be 128 characters or fewer'),
})

const loginBody = z.object({
  username: z.string(),
  password: z.string(),
})

const LOCK_AFTER_ATTEMPTS = 5
const LOCK_DURATION_MS = 15 * 60 * 1000

const gameAuthRoutes: FastifyPluginAsync = async (app) => {

  // POST /game/auth/register
  app.post('/register', async (request, reply) => {
    const parsed = registerBody.safeParse(request.body)
    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message ?? 'Validation error'
      return reply.code(422).send(apiError(message, 'VALIDATION_ERROR'))
    }
    const { username, password } = parsed.data

    const [existing] = await db
      .select({ id: accounts.id })
      .from(accounts)
      .where(eq(accounts.username, username))

    if (existing) {
      return reply.code(409).send(apiError('Username already taken', 'USERNAME_TAKEN'))
    }

    const passwordHash = await bcrypt.hash(password, 12)

    const [created] = await db
      .insert(accounts)
      .values({ username, passwordHash })
      .returning({ id: accounts.id })

    if (!created) throw new Error('Account creation failed unexpectedly')

    request.session.accountId = created.id
    request.session.username = username

    return reply.code(201).send({ username })
  })

  // POST /game/auth/login
  app.post('/login', async (request, reply) => {
    const parsed = loginBody.safeParse(request.body)
    if (!parsed.success) {
      return reply.code(422).send(apiError('Validation error', 'VALIDATION_ERROR'))
    }
    const { username, password } = parsed.data

    const [account] = await db
      .select()
      .from(accounts)
      .where(eq(accounts.username, username))

    // Generic 401 — never reveal whether the username exists
    if (!account) {
      return reply.code(401).send(apiError('Invalid credentials', 'INVALID_CREDENTIALS'))
    }

    if (account.lockedUntil && account.lockedUntil > new Date()) {
      return reply.code(423).send({
        ...apiError('Account temporarily locked', 'ACCOUNT_LOCKED'),
        unlocksAt: account.lockedUntil.toISOString(),
      })
    }

    const valid = await bcrypt.compare(password, account.passwordHash)

    if (!valid) {
      const newAttempts = account.failedLoginAttempts + 1
      const lockedUntil = newAttempts >= LOCK_AFTER_ATTEMPTS
        ? new Date(Date.now() + LOCK_DURATION_MS)
        : null

      await db
        .update(accounts)
        .set({ failedLoginAttempts: newAttempts, lockedUntil })
        .where(eq(accounts.id, account.id))

      if (lockedUntil) {
        return reply.code(423).send({
          ...apiError('Account temporarily locked', 'ACCOUNT_LOCKED'),
          unlocksAt: lockedUntil.toISOString(),
        })
      }

      return reply.code(401).send(apiError('Invalid credentials', 'INVALID_CREDENTIALS'))
    }

    await db
      .update(accounts)
      .set({ failedLoginAttempts: 0, lockedUntil: null })
      .where(eq(accounts.id, account.id))

    request.session.accountId = account.id
    request.session.username = account.username

    return { username: account.username }
  })

  // POST /game/auth/logout
  app.post('/logout', { preHandler: requirePlayerAuth }, async (request, reply) => {
    await destroySession(request)
    return reply.code(204).send()
  })

  // GET /game/auth/me
  app.get('/me', { preHandler: requirePlayerAuth }, async (request) => {
    return { username: request.session.username }
  })

}

export default gameAuthRoutes
