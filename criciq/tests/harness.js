import { mkdtemp } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import net from 'node:net'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import crypto from 'node:crypto'
import { localMongo } from '../scripts/local.js'
export async function fixture({ seed = true, mode = 'demo' } = {}) {
  const temp = await mkdtemp(path.join(os.tmpdir(), 'criciq-test-'))
  const mongo = await localMongo(temp, 0)
  process.env.DATA_MODE = mode
  process.env.MONGODB_URI = mongo.getUri()
  process.env.JWT_ACCESS_SECRET = crypto.randomBytes(48).toString('hex')
  const listener = net.createServer()
  listener.listen(0, '127.0.0.1')
  await once(listener, 'listening')
  const port = listener.address().port
  await new Promise((r) => listener.close(r))
  const base = 'http://127.0.0.1:' + port
  const db = await import('../server/db.js')
  await db.connect()
  if (seed) await (await import('../server/demo.js')).seedDemo()
  let child,
    logs = ''
  async function start() {
    child = spawn(process.execPath, ['server/start.js'], {
      env: {
        ...process.env,
        PORT: String(port),
        NODE_ENV: 'test',
        FRONTEND_URL: base,
        GOOGLE_CLIENT_ID: '',
        CRICKET_PROVIDER: '',
        CRICKET_API_KEY: '',
      },
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    child.stdout.on('data', (b) => {
      logs = (logs + b).slice(-4000)
    })
    child.stderr.on('data', (b) => {
      logs = (logs + b).slice(-4000)
    })
    for (let i = 0; i < 80; i++) {
      if (
        await fetch(base + '/ready')
          .then((r) => r.ok)
          .catch(() => false)
      )
        return
      if (child.exitCode != null) break
      await new Promise((r) => setTimeout(r, 150))
    }
    throw Error('Server did not become ready: ' + logs)
  }
  async function stop() {
    if (child && child.exitCode == null && child.signalCode == null) {
      const done = once(child, 'exit')
      child.kill()
      await done
    }
  }
  await start()
  return {
    base,
    db,
    mongo,
    stop,
    start,
    async close() {
      await stop()
      await (await import('mongoose')).default.disconnect()
      await mongo.stop({ doCleanup: true, force: true })
    },
  }
}
export function client(base) {
  let cookies = {}
  const cookieHeader = () =>
    Object.entries(cookies)
      .map(([k, v]) => k + '=' + v)
      .join('; ')
  const request = async (url, method = 'GET', data) => {
    const r = await fetch(base + '/api/v1' + url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'X-CricIQ-Request': '1',
        cookie: cookieHeader(),
      },
      body: data === undefined ? undefined : JSON.stringify(data),
    })
    for (const header of r.headers.getSetCookie()) {
      const [k, v] = header.split(';')[0].split('=')
      cookies[k] = v
    }
    const body = r.status === 204 ? {} : await r.json()
    return { status: r.status, ...body }
  }
  return Object.assign(request, { cookieHeader })
}
