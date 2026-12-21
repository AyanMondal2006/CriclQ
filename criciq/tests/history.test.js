import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { fixture, client } from './harness.js'
test('historical workspace imports all formats and serves a player forecast from stored innings', async (t) => {
  const f = await fixture({ seed: false, mode: 'production' })
  t.after(() => f.close())
  const request = client(f.base)
  const email = 'historian@example.org'
  await request('/auth/register', 'POST', {
    email,
    password: 'test-history-password',
    name: 'History desk',
  })
  await f.db.User.updateOne({ email }, { $set: { role: 'admin' } })
  for (const file of (await fs.readdir('data/historical')).filter((n) =>
    n.endsWith('.json'),
  )) {
    const raw = JSON.parse(await fs.readFile('data/historical/' + file, 'utf8'))
    const result = await request('/admin/import', 'POST', {
      id: file.slice(0, -5),
      record: raw,
    })
    assert.equal(result.status, 200, result.error)
  }
  const dash = await request('/dashboard')
  assert.equal(dash.data.matchCount, 23)
  assert.equal(dash.data.liveCount, 0)
  const top = (await request('/rankings?format=IPL&limit=40')).data.find(
    (p) => p.stats.batInnings >= 5,
  )
  const forecast = await request('/ai/predict/player', 'POST', {
    format: 'IPL',
    player: top.key,
  })
  assert.equal(forecast.status, 200)
  assert.equal(forecast.data.inputs.length, 5)
  const match = (await request('/matches/cs-1539443')).data
  assert.equal(match.format, 'Test')
  assert.equal(match.scores.length, 4)
  const fixtureData = {
    teams: ['Example A', 'Example B'],
    venue: 'Example oval',
    format: 'ODI',
    date: '2027-01-01',
    competition: 'Example cup',
  }
  const created = await request('/admin/records/fixtures', 'POST', fixtureData)
  assert.equal(created.status, 201)
  assert.equal(
    (await request('/matches/upcoming')).data[0].key,
    created.data.key,
  )
  await request('/admin/records/fixtures/' + created.data._id, 'PUT', {
    ...fixtureData,
    venue: 'Edited oval',
  })
  assert.equal(
    (await request('/matches/' + created.data.key)).data.venue,
    'Edited oval',
  )
  assert.equal(
    (await request('/admin/records/fixtures/' + created.data._id, 'DELETE'))
      .status,
    204,
  )
  const ranking = {
    category: 'Batting',
    format: 'ODI',
    gender: 'Women',
    date: '2026-01-01',
    publisher: 'Authorized test source',
    url: 'https://example.org/rankings',
    rows: [{ name: 'Test player', rating: 750, rank: 1, change: 0 }],
  }
  assert.equal(
    (await request('/admin/records/rankings', 'POST', ranking)).status,
    201,
  )
  assert.equal(
    (await request('/rankings/snapshots?format=ODI&gender=Women')).data.rows[0]
      .rating,
    750,
  )
  const named = {
    name: 'Example CC',
    coach: 'Example coach',
    url: 'https://example.org/squad',
  }
  assert.equal(
    (await request('/admin/records/teams', 'POST', named)).status,
    201,
  )
  assert.equal(
    (await request('/teams/Example%20CC')).data.info.coach,
    'Example coach',
  )
  const result = await request('/admin/sync', 'POST', {})
  assert.equal(result.status, 503)
})
test('provider failure preserves published state and logs the failed job', async (t) => {
  const f = await fixture({ seed: false, mode: 'production' })
  t.after(() => f.close())
  const { syncProvider } = await import('../server/ingest.js')
  process.env.CRICKET_PROVIDER = 'cricketdata'
  process.env.CRICKET_API_KEY = 'fixture-key'
  const network = globalThis.fetch
  try {
    globalThis.fetch = async () =>
      Response.json({
        status: 'success',
        data: [
          {
            id: 'one',
            teams: ['A', 'B'],
            status: 'In progress',
            matchStarted: true,
            matchEnded: false,
            score: [],
          },
        ],
        info: { totalRows: 1, hitsToday: 1, hitsLimit: 5 },
      })
    assert.equal((await syncProvider()).count, 1)
    assert.equal((await syncProvider()).skipped, true)
    await f.db.Lease.updateOne(
      { key: 'live-sync' },
      { $set: { until: new Date(0) } },
    )
    globalThis.fetch = async () => new Response('', { status: 429 })
    await assert.rejects(syncProvider(), /429/)
    assert.equal((await f.db.Match.findOne({ key: 'cd-one' })).state, 'live')
    assert.equal(await f.db.Log.countDocuments({ status: 'failed' }), 1)
  } finally {
    globalThis.fetch = network
    delete process.env.CRICKET_API_KEY
    delete process.env.CRICKET_PROVIDER
  }
})
