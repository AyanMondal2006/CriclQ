import path from 'node:path'
import os from 'node:os'
import { fileURLToPath } from 'node:url'
import { createServer } from 'node:http'
import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import rateLimit from 'express-rate-limit'
import { Server } from 'socket.io'
import mongoose from 'mongoose'
import {
  connect,
  connected,
  mode,
  Match,
  Ball,
  Player,
  Notice,
  Saved,
  User,
} from './db.js'
import { auth, identity, requireUser } from './auth.js'
import { catalog } from './catalog.js'
import { editorial } from './editorial.js'
import { community } from './community.js'
import { advanceDemo } from './demo.js'
import { syncNews } from './news-provider.js'
import { syncProvider } from './ingest.js'
const app = express(),
  http = createServer(app)
const production = process.env.NODE_ENV === 'production'
const localHosts = new Set([
  'localhost',
  '127.0.0.1',
  '[::1]',
  ...Object.values(os.networkInterfaces())
    .flat()
    .map((n) => n.address),
])
function originAllowed(value) {
  if (!value) return true
  try {
    const url = new URL(value)
    return (
      value === process.env.FRONTEND_URL ||
      (!production &&
        ['http:', 'https:'].includes(url.protocol) &&
        localHosts.has(url.hostname))
    )
  } catch {
    return false
  }
}
app.disable('x-powered-by')
app.set('query parser', 'simple')
if (process.env.TRUST_PROXY_HOPS)
  app.set('trust proxy', Number(process.env.TRUST_PROXY_HOPS))
const origins = {
  origin: (origin, cb) => cb(null, originAllowed(origin)),
  credentials: true,
}
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        'upgrade-insecure-requests': production ? [] : null,
        'img-src': ["'self'", 'data:', 'https://*.googleusercontent.com'],
        'connect-src': ["'self'", 'https://accounts.google.com/gsi/'],
        'script-src': ["'self'", 'https://accounts.google.com/gsi/client'],
        'frame-src': ["'self'", 'https://accounts.google.com/gsi/'],
        'style-src': [
          "'self'",
          "'unsafe-inline'",
          'https://accounts.google.com/gsi/style',
        ],
      },
    },
    strictTransportSecurity: production ? undefined : false,
    crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  }),
)
app.use(cors(origins))
app.use('/api/v1/admin/import', express.json({ limit: '6mb' }))
app.use(express.json({ limit: '64kb' }))
app.get('/api/v1/openapi.json', (_req, res) =>
  res.sendFile(fileURLToPath(new URL('../docs/openapi.json', import.meta.url))),
)
app.get('/health', (_req, res) => res.json({ status: 'alive' }))
let initialized = false
const ready = () =>
  connected() &&
  initialized &&
  !!process.env.JWT_ACCESS_SECRET &&
  process.env.JWT_ACCESS_SECRET.length >= 32
app.get('/ready', (_req, res) =>
  res.status(ready() ? 200 : 503).json({
    ready: ready(),
    database: connected() ? 'connected' : 'unavailable',
    mode,
  }),
)
app.use(
  '/api',
  rateLimit({
    windowMs: 60000,
    limit: 500,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'Request limit reached' },
  }),
)
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store')
  if (!ready())
    return res.status(503).json({
      error: 'Service unavailable. Check MongoDB and server configuration.',
    })
  if (
    !['GET', 'HEAD', 'OPTIONS'].includes(req.method) &&
    req.get('X-CricIQ-Request') !== '1'
  )
    return res.status(403).json({ error: 'Missing request header' })
  if (
    Object.values(req.query).some(
      (v) => typeof v !== 'string' || v.length > 1000,
    )
  )
    return res.status(400).json({ error: 'Invalid query parameter' })
  next()
})
app.use('/api/v1/auth', auth)
app.use('/api/v1', requireUser)
app.get('/api/v1/status', (_req, res) =>
  res.json({
    data: {
      mode,
      provider: process.env.CRICKET_PROVIDER || null,
      liveConfigured: !!process.env.CRICKET_API_KEY,
    },
  }),
)
app.use('/api/v1/admin', editorial)
app.use('/api/v1', catalog, community)
app.use('/api', (_req, res) =>
  res.status(404).json({ error: 'Unknown endpoint' }),
)
const dist = fileURLToPath(new URL('../dist/', import.meta.url))
app.use(express.static(dist))
app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')))
app.use((err, _req, res, _next) => {
  const status =
    err.status ||
    {
      ValidationError: 400,
      CastError: 400,
      MongoServerSelectionError: 503,
      MongoNetworkError: 503,
    }[err.name] ||
    (err.code === 11000 ? 409 : 500)
  if (status >= 500)
    console.error(
      JSON.stringify({ event: 'request_failed', type: err.name, status }),
    )
  res.status(status).json({
    error:
      status === 500
        ? 'Request could not be completed'
        : err.code === 11000
          ? 'Record already exists or has changed'
          : err.message,
  })
})
const io = new Server(http, {
  cors: origins,
  allowRequest: (req, cb) => cb(null, originAllowed(req.headers.origin)),
  maxHttpBufferSize: 8192,
})
app.set('io', io)
app.set('notifyMatch', notify)
io.use(async (socket, next) => {
  try {
    const user = await identity(socket.request)
    socket.data.userId = user.id
    next()
  } catch {
    next(new Error('Sign in to receive match updates'))
  }
})
io.on('connection', (socket) => {
  socket.join([
    'user:' + socket.data.userId,
    'session:' + socket.request.sessionId,
  ])
  socket.on('match:subscribe', async (key) => {
    if (
      typeof key !== 'string' ||
      !/^[-\w]{1,160}$/.test(key) ||
      socket.rooms.size > 20
    )
      return
    try {
      await socket.join('match:' + key)
      const m = await Match.findOne({ key, revision: { $exists: true } }).lean()
      if (m) socket.emit('match:snapshot', m)
    } catch {
      socket.emit('match:error', { message: 'Snapshot unavailable' })
    }
  })
  socket.on('match:unsubscribe', (key) => {
    if (typeof key === 'string') socket.leave('match:' + key)
  })
})
async function notify(m, previous) {
  const room = io.to('match:' + m.key)
  room.emit('match:score:update', m)
  room.emit('match:status:update', {
    key: m.key,
    state: m.state,
    revision: m.revision,
  })
  room.emit('match:event', {
    key: m.key,
    result: m.result,
    revision: m.revision,
  })
  room.emit('match:commentary:update', { key: m.key, revision: m.revision })
  const events = []
  if (previous?.state !== m.state)
    events.push({ type: 'status', key: m.state, message: m.result || m.state })
  if (m.source === 'Demo' && m.state === 'live') {
    const last = await Ball.findOne({ match: m._id, revision: m.revision })
      .sort({ seq: -1 })
      .lean()
    if (last) {
      const name =
        (await Player.findOne({ key: last.batter }).select('name').lean())
          ?.name || 'Batter'
      if (last.wickets.length)
        events.push({
          type: 'wickets',
          key: 'w-' + last.seq,
          message: 'Wicket in over ' + (last.over + 1),
        })
      if ((last.bat === 4 || last.bat === 6) && !last.nonBoundary)
        events.push({
          type: 'boundaries',
          key: 'b-' + last.seq,
          message: name + ' hit a ' + (last.bat === 4 ? 'four' : 'six'),
        })
    }
  }
  if (!events.length) return
  const watchers = await Saved.find({
    $or: [
      { kind: 'watchlist', key: m.key },
      { kind: 'favourites', key: { $in: m.teams } },
    ],
  })
    .select('user')
    .lean()
  const users = await User.find({
    _id: { $in: watchers.map((w) => w.user) },
    'preferences.matchUpdates': { $ne: false },
  })
    .select('preferences')
    .lean()
  for (const user of users)
    for (const event of events) {
      if (user.preferences?.[event.type] === false) continue
      const query = { user: user._id, key: m.key + '-' + event.key }
      const n = {
        ...query,
        message: m.title + ' · ' + event.message,
        href: '/matches/' + m.key,
      }
      const inserted = await Notice.updateOne(
        query,
        { $setOnInsert: n },
        { upsert: true },
      )
      if (inserted.upsertedCount)
        io.to('user:' + user._id).emit('notification', n)
    }
}
let connecting = false,
  busy = false
async function reconnect() {
  if ((connected() && initialized) || connecting) return
  connecting = true
  try {
    await connect()
    initialized = true
  } catch {
    console.error(JSON.stringify({ event: 'database_unavailable' }))
  } finally {
    connecting = false
  }
}
async function job() {
  if (!ready() || busy) return
  busy = true
  try {
    if (mode === 'demo') await advanceDemo(notify)
    else {
      await syncNews()
      if (
        process.env.CRICKET_PROVIDER === 'cricketdata' &&
        process.env.CRICKET_API_KEY
      )
        await syncProvider(notify)
    }
  } catch (e) {
    console.error(JSON.stringify({ event: 'sync_failed', type: e.name }))
  } finally {
    busy = false
  }
}
const port = Number(process.env.PORT || 4300)
http.listen(port, () =>
  console.log('CricIQ listening on port ' + port + ' (' + mode + ')'),
)
await reconnect()
const retry = setInterval(reconnect, 10000)
const timer = setInterval(job, mode === 'demo' ? 45000 : 60000)
if (mode === 'production') void job()
async function stop() {
  clearInterval(timer)
  clearInterval(retry)
  io.close()
  http.close()
  await mongoose.disconnect()
  process.exit(0)
}
process.on('SIGINT', stop)
process.on('SIGTERM', stop)
