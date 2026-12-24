import test from 'node:test'
import assert from 'node:assert/strict'
import { fixture, client } from './harness.js'
import { readFileSync } from 'node:fs'
test('MongoDB-backed accounts, imports, editorial records, room recovery and outages', async (t) => {
  const f = await fixture({ seed: false, mode: 'production' })
  t.after(() => f.close())
  const request = client(f.base),
    anonymous = client(f.base)
  const { normalize, publish } = await import('../server/ingest.js')
  const raw = JSON.parse(
    readFileSync(new URL('../data/historical/335982.json', import.meta.url)),
  )
  let match
  await t.test(
    'guests must authenticate for cricket data and match rooms',
    async () => {
      for (const endpoint of [
        '/dashboard',
        '/players',
        '/matches/live',
        '/teams',
        '/news',
        '/status',
      ])
        assert.equal((await anonymous(endpoint)).status, 401)
      const { io } = await import('socket.io-client')
      const socket = io(f.base, {
        autoConnect: false,
        reconnection: false,
        transports: ['websocket'],
      })
      try {
        await new Promise((resolve, reject) => {
          const timeout = setTimeout(
            () => reject(Error('Guest handshake did not complete')),
            4000,
          )
          socket.once('connect_error', () => {
            clearTimeout(timeout)
            resolve()
          })
          socket.once('connect', () => {
            clearTimeout(timeout)
            reject(Error('Guest socket accepted'))
          })
          socket.connect()
        })
      } finally {
        socket.disconnect()
      }
    },
  )
  const user = {
    name: 'Test reader',
    email: 'reader@example.org',
    password: 'test-account-password',
  }
  assert.equal((await request('/auth/register', 'POST', user)).status, 201)
  await t.test(
    'empty production database exposes no synthetic scores',
    async () => {
      assert.equal((await request('/dashboard')).data.matchCount, 0)
      assert.equal((await request('/matches/live')).data.length, 0)
    },
  )
  await t.test(
    'reimport is idempotent; redated revision replaces active analytics',
    async () => {
      const data = normalize(raw, '335982')
      match = await publish(data)
      await publish(data)
      assert.equal(await f.db.Ball.countDocuments(), data.balls.length)
      assert.equal(
        (await request('/rankings?metric=runs')).data[0].stats.runs,
        158,
      )
      const revised = structuredClone(raw)
      revised.info.venue = 'Editorial test venue'
      await publish(normalize(revised, '335982'))
      assert.equal(
        (await request('/rankings?metric=runs')).data[0].stats.runs,
        158,
      )
      assert.equal(
        (await request('/matches/' + match.key)).data.venue,
        'Editorial test venue',
      )
    },
  )
  await t.test(
    'explorer uses published innings and keeps personal photos private',
    async () => {
      const roster = await request('/players?format=IPL&sort=runs&limit=1')
      const [leader] = roster.data
      assert.equal(leader.stats.runs, 158)
      const path = '/players/' + leader.key
      const profile = (await request(path + '?format=all')).data
      assert.equal(profile.byFormat[0].stats.runs, 158)
      assert.equal(profile.history[0].matchKey, match.key)
      assert.equal(profile.history[0].venue, 'Editorial test venue')
      const other = client(f.base)
      const email = 'other-reader@example.org'
      await other('/auth/register', 'POST', { ...user, email })
      const upload = (client, scope, body) =>
        fetch(f.base + '/api/v1' + path + '/photo?scope=' + scope, {
          method: 'PUT',
          headers: {
            cookie: client.cookieHeader(),
            'X-CricIQ-Request': '1',
            'Content-Type': 'image/jpeg',
          },
          body,
        })
      const image = readFileSync('client/public/ground.jpg')
      assert.equal((await upload(request, 'personal', 'bad image')).status, 400)
      assert.equal((await upload(request, 'shared', image)).status, 403)
      assert.equal((await upload(request, 'personal', image)).status, 200)
      const url = (await request(path)).data.personalPhoto
      assert.ok(url)
      assert.equal((await other(path)).data.personalPhoto, undefined)
      assert.equal(
        (
          await fetch(f.base + url, {
            headers: { cookie: other.cookieHeader() },
          })
        ).status,
        404,
      )
      await f.db.User.updateOne({ email }, { $set: { role: 'editor' } })
      assert.equal((await upload(other, 'shared', image)).status, 200)
      const withShared = (await request(path)).data
      assert.ok(withShared.sharedPhoto)
      assert.equal(withShared.personalPhoto, url)
      assert.equal(
        (await request(path + '/photo?scope=shared', 'DELETE')).status,
        403,
      )
      assert.equal((await request(path + '/photo', 'DELETE')).status, 200)
      assert.equal(
        (await other(path + '/photo?scope=shared', 'DELETE')).status,
        200,
      )
      assert.equal(await f.db.PlayerPhoto.countDocuments(), 0)
      assert.deepEqual(
        (
          await f.db.Audit.find({ record: leader.key }).sort({ createdAt: 1 })
        ).map((row) => row.action),
        ['Updated player photo', 'Removed player photo'],
      )
    },
  )
  await t.test(
    'registration, role restrictions, refresh, persisted favourites',
    async () => {
      const user = {
        name: 'Test reader',
        email: 'reader@example.org',
        password: 'test-account-password',
      }
      assert.equal(
        (await request('/auth/register', 'POST', { ...user, role: 'admin' }))
          .status,
        400,
      )
      assert.equal(
        (
          await request('/auth/login', 'POST', {
            email: user.email,
            password: user.password,
          })
        ).status,
        200,
      )
      assert.equal((await request('/auth/refresh', 'POST')).status, 200)
      assert.equal((await request('/admin')).status, 403)
      assert.equal((await anonymous('/users/me/favourites')).status, 401)
      assert.equal(
        (
          await request('/users/me/watchlist', 'PUT', {
            key: match.key,
            label: match.title,
            href: '/matches/' + match.key,
          })
        ).status,
        200,
      )
      await f.stop()
      await f.start()
      assert.equal(
        (await request('/users/me/watchlist')).data[0].key,
        match.key,
      )
    },
  )
  await t.test(
    'authorized admin CRUD persists and source records remain protected',
    async () => {
      await f.db.User.updateOne(
        { email: 'reader@example.org' },
        { $set: { role: 'admin' } },
      )
      const data = {
        title: 'Test match report',
        summary: 'Verified test summary.',
        url: 'https://example.org/report',
        publisher: 'Test desk',
        category: 'Match report',
        date: '2026-01-01',
      }
      const result = await request('/admin/news', 'POST', data)
      assert.equal(result.status, 201)
      const key = result.data.key
      assert.equal((await request('/news/' + key)).data.title, data.title)
      assert.equal(
        (
          await request('/admin/news/' + key, 'PUT', {
            ...data,
            title: 'Corrected title',
          })
        ).status,
        200,
      )
      assert.equal(
        (await f.db.Article.findOne({ key })).title,
        'Corrected title',
      )
      assert.equal((await request('/admin/news/' + key, 'DELETE')).status, 204)
      assert.equal((await request('/news/' + key)).status, 404)
      assert.equal(await f.db.Audit.countDocuments({ record: key }), 3)
    },
  )
  await t.test(
    'room joins deliver persisted snapshots on reconnect',
    async () => {
      const { io } = await import('socket.io-client')
      for (let i = 0; i < 2; i++) {
        const socket = io(f.base, {
          autoConnect: false,
          transports: ['websocket'],
          extraHeaders: { Cookie: request.cookieHeader() },
          reconnection: false,
        })
        try {
          const snapshot = new Promise((resolve, reject) => {
            const timer = setTimeout(
              () => reject(Error('snapshot timeout')),
              4000,
            )
            socket.once('match:snapshot', (m) => {
              clearTimeout(timer)
              resolve(m)
            })
            socket.once('connect', () =>
              socket.emit('match:subscribe', match.key),
            )
          })
          socket.connect()
          assert.equal((await snapshot).key, match.key)
        } finally {
          socket.disconnect()
        }
      }
    },
  )
  await t.test(
    'degraded services return explicit errors and logout revokes session',
    async () => {
      assert.equal(
        (await request('/ai/predict/player', 'POST', {})).status,
        400,
      )
      assert.equal(
        (
          await request('/auth/forgot-password', 'POST', {
            email: 'reader@example.org',
          })
        ).status,
        503,
      )
      assert.equal((await request('/auth/logout', 'POST')).status, 204)
      assert.equal((await request('/auth/profile')).status, 401)
      assert.equal(
        (
          await request('/auth/login', 'POST', {
            email: 'reader@example.org',
            password: 'wrong',
          })
        ).status,
        401,
      )
      await f.mongo.stop({ doCleanup: false })
      for (let i = 0; i < 80; i++) {
        if ((await fetch(f.base + '/ready')).status === 503) break
        await new Promise((r) => setTimeout(r, 200))
      }
      assert.equal((await fetch(f.base + '/ready')).status, 503)
      assert.equal((await anonymous('/matches/live')).status, 503)
    },
  )
})
