import 'dotenv/config'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import Fastify from 'fastify'
import cors from '@fastify/cors'
import cookie from '@fastify/cookie'
import session from '@fastify/session'
import gameAuthRoutes from './routes/game/auth'
import adminAuthRoutes from './routes/admin/auth'
import adminDataRoutes from './routes/admin/data'
import saveRoutes from './routes/game/saves'
import gameDataRoutes from './routes/game/data'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ADMIN_HTML = readFileSync(join(__dirname, '../public/admin/index.html'), 'utf-8')

const SESSION_SECRET = process.env['SESSION_SECRET']
if (!SESSION_SECRET || SESSION_SECRET.length < 32) {
  throw new Error('SESSION_SECRET must be set and at least 32 characters')
}

const app = Fastify({ logger: true })

const ALLOWED_ORIGINS = (process.env['ALLOWED_ORIGINS'] ?? 'http://localhost:5173').split(',')

await app.register(cors, {
  origin: ALLOWED_ORIGINS,
  credentials: true,
})
await app.register(cookie)
await app.register(session, {
  secret: SESSION_SECRET,
  cookiePrefix: 'xanastasia_',
  cookie: {
    httpOnly: true,
    secure: process.env['NODE_ENV'] === 'production',
    sameSite: 'strict',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  },
})

app.addContentTypeParser('application/json', { parseAs: 'string' }, (_req, body, done) => {
  if (!body || body.length === 0) { done(null, {}); return }
  try { done(null, JSON.parse(body as string)) }
  catch (err) { done(err as Error) }
})

await app.register(gameAuthRoutes, { prefix: '/game/auth' })
await app.register(adminAuthRoutes, { prefix: '/admin/auth' })
await app.register(adminDataRoutes, { prefix: '/admin/data' })
await app.register(saveRoutes, { prefix: '/game/saves' })
await app.register(gameDataRoutes, { prefix: '/game/data' })

app.get('/admin', async (_request, reply) => {
  return reply.type('text/html').send(ADMIN_HTML)
})

app.get('/health', async () => {
  return { status: 'ok', timestamp: new Date().toISOString() }
})

const port = Number(process.env['PORT'] ?? 3000)
try {
  await app.listen({ port, host: '0.0.0.0' })
} catch (err) {
  app.log.error(err)
  process.exit(1)
}
