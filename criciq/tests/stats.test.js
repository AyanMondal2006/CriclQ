import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { normalize, providerMatch } from '../server/ingest.js'
import {
  aggregate,
  scoreInnings,
  ballsFromOvers,
  overs,
} from '../server/cricket.js'
import { sampleMatch } from '../server/demo.js'
import { optimize, validateSquad } from '../server/fantasy.js'
const raw = JSON.parse(
  readFileSync(new URL('../data/historical/335982.json', import.meta.url)),
)
test('Cricsheet IPL opening scorecard and unbeaten 158', () => {
  const r = normalize(raw, '335982')
  assert.deepEqual(
    r.match.scores.map((s) => [s.runs, s.wickets, s.legal]),
    [
      [222, 3, 120],
      [82, 10, 91],
    ],
  )
  const id = r.players.find((p) => p.name === 'BB McCullum').key
  const s = aggregate(r.lines.filter((l) => l.player === id))
  assert.equal(s.runs, 158)
  assert.equal(s.balls, 73)
  assert.equal(s.sixes, 13)
  assert.equal(s.outs, 0)
  assert.equal(s.average, null)
  assert.equal(r.match.result, 'Kolkata Knight Riders won by 140 runs')
  assert.equal(r.match.format, 'IPL')
})
test('overs use legal ball counts', () => {
  assert.equal(ballsFromOvers(15.1), 91)
  assert.equal(overs(91), '15.1')
  assert.equal(ballsFromOvers(20), 120)
  assert.throws(() => ballsFromOvers(2.6))
})
test('wides, no-balls, byes, leg-byes, runouts, retired hurt and super overs', () => {
  const base = {
    team: 'A',
    innings: 1,
    over: 0,
    batter: 'a',
    bowler: 'b',
    nonStriker: 'c',
    bat: 0,
    total: 0,
    extras: {},
    wickets: [],
  }
  const balls = [
    { extras: { wides: 2 }, total: 2 },
    { extras: { noballs: 1 }, bat: 4, total: 5 },
    { extras: { byes: 2 }, total: 2 },
    { extras: { legbyes: 1 }, total: 1 },
    { wickets: [{ player: 'c', kind: 'run out', fielders: ['d'] }] },
    { wickets: [{ player: 'a', kind: 'retired hurt' }] },
    { innings: 2, superOver: true, bat: 6, total: 6 },
  ]
  const result = scoreInnings(
    balls.map((x) => ({ ...base, ...x })),
    ['A', 'B'],
  )
  const bowler = aggregate(result.lines.filter((r) => r.player === 'b')),
    batter = aggregate(result.lines.filter((r) => r.player === 'a'))
  assert.equal(bowler.conceded, 7)
  assert.equal(bowler.wickets, 0)
  assert.equal(bowler.legal, 4)
  assert.equal(batter.balls, 5)
  assert.equal(batter.runs, 4)
  assert.equal(batter.outs, 0)
  assert.equal(result.scores[0].wickets, 1)
  assert.equal(result.scores.length, 2)
})
test('invalid delivery totals rejected before writes', () => {
  const bad = structuredClone(raw)
  bad.innings[0].overs[0].deliveries[0].runs.total = 99
  assert.throws(() => normalize(bad, '335982'), /reconcile/)
})
test('provider summaries preserve coverage and unknown status', () => {
  const m = providerMatch({
    id: '1',
    teams: ['A', 'B'],
    status: 'Rain',
    score: [{ inning: 'A Inning 1', r: 23, w: 1, o: 3.2 }],
  })
  assert.equal(m.scores[0].legal, 20)
  assert.equal(m.state, 'unknown')
  assert.throws(() => providerMatch({}))
})
test('demo replay is deterministic per match and deliveries reconcile', () => {
  const a = sampleMatch(0, 'live', '2026-01-01', 60),
    b = sampleMatch(0, 'live', '2026-01-01', 61)
  assert.deepEqual(a.balls, b.balls.slice(0, -1))
  assert.equal(b.match.scores[1].legal, 61)
})
test('optimizer satisfies budget and role restrictions', () => {
  const pool = {
    budget: 100,
    teamMax: 7,
    minimum: { Batter: 3, Bowler: 3 },
    players: Array.from({ length: 20 }, (_, i) => ({
      key: String(i),
      team: i < 10 ? 'A' : 'B',
      role: i % 2 ? 'Batter' : 'Bowler',
      credits: 8 + (i % 3),
      estimate: 80 - i,
    })),
  }
  const s = optimize(pool)
  assert.equal(validateSquad(pool, s.players, s.captain, s.vice).length, 11)
  assert.throws(() => validateSquad(pool, s.players, s.captain, s.captain))
  assert.throws(() => optimize({ ...pool, budget: 10 }))
})
