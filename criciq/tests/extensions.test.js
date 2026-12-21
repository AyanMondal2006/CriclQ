import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { predict } from '../server/predict.js'
import { playerEstimate } from '../server/player-prediction.js'
import { guardianArticle } from '../server/news-provider.js'
import { normalize } from '../server/ingest.js'
import { teamStats } from '../server/team-stats.js'
test('real sample covers international and franchise cricket, including a four-innings Test', () => {
  const formats = new Set()
  let longest = 0
  for (const file of fs
    .readdirSync('data/historical')
    .filter((s) => s.endsWith('.json'))) {
    const { match } = normalize(
      JSON.parse(fs.readFileSync('data/historical/' + file)),
      file.slice(0, -5),
    )
    formats.add(match.format)
    longest = Math.max(longest, match.scores.length)
  }
  assert.deepEqual([...formats].sort(), ['IPL', 'ODI', 'T20I', 'Test'])
  assert.equal(longest, 4)
})
test('CSV plus sidecar preserves IPL scorecard and rejects duplicate delivery', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'criciq-csv-')),
    file = path.join(dir, '335982.csv')
  try {
    execFileSync(process.env.PYTHON || 'python', [
      'scripts/csv-history.py',
      'export',
      'data/historical/335982.json',
      file,
    ])
    const raw = JSON.parse(
      execFileSync(process.env.PYTHON || 'python', [
        'scripts/csv-history.py',
        'read',
        file,
      ]),
    )
    assert.deepEqual(
      normalize(raw, '335982'),
      normalize(
        JSON.parse(fs.readFileSync('data/historical/335982.json')),
        '335982',
      ),
    )
    const rows = fs.readFileSync(file, 'utf8').trimEnd().split(/\r?\n/)
    rows.splice(2, 0, rows[1])
    fs.writeFileSync(file, rows.join('\n'))
    assert.throws(() =>
      execFileSync(
        process.env.PYTHON || 'python',
        ['scripts/csv-history.py', 'read', file],
        { stdio: 'pipe' },
      ),
    )
  } finally {
    for (const n of fs.readdirSync(dir)) fs.unlinkSync(path.join(dir, n))
    fs.rmdirSync(dir)
  }
})
test('IPL model enforces scope and chase probability reacts to required runs', async () => {
  const input = {
    format: 'IPL',
    runsNeeded: 72,
    ballsRemaining: 48,
    wicketsRemaining: 7,
    target: 181,
  }
  const a = await predict(input),
    b = await predict({ ...input, runsNeeded: 40 })
  assert.ok(
    a.probability > 0 && a.probability < b.probability && b.probability < 1,
  )
  await assert.rejects(predict({ ...input, format: 'Test' }))
})
test('batter forecast returns empirical range and checks sample size', () => {
  const rows = [4, 12, 32, 67, 1].map((runs) => ({
    date: '2025-01-01',
    stat: { batInnings: 1, runs, balls: 20 },
  }))
  const p = playerEstimate(rows)
  assert.ok(p.interval[0] <= p.estimate && p.interval[1] >= p.estimate)
  assert.throws(() => playerEstimate(rows.slice(1)))
})
test('Guardian links have stable identities and validate publisher URL', () => {
  const row = {
    id: 'sport/story',
    webUrl: 'https://www.theguardian.com/sport/story',
    webTitle: 'Cricket',
    webPublicationDate: '2026-06-05T10:00:00Z',
  }
  assert.equal(guardianArticle(row).key, guardianArticle(row).key)
  assert.throws(() =>
    guardianArticle({ ...row, webUrl: 'https://example.com' }),
  )
})
test('team records handle wins, draws and ties', () => {
  const data = ['A won by 1 wicket', 'draw', 'tie', 'No result'].map(
    (result) => ({
      teams: ['A', 'B'],
      state: 'recent',
      format: 'Test',
      venue: 'Ground',
      result,
      scores: [],
    }),
  )
  assert.deepEqual(teamStats('A', data).outcomes, {
    won: 1,
    lost: 0,
    tied: 1,
    drawn: 1,
    other: 1,
  })
})
