export const round = (n) => Math.round(n * 100) / 100
export const ratio = (n, d, k = 1) => (d ? round((n * k) / d) : null)
export const overs = (legal, size = 6) =>
  Math.floor(legal / size) + '.' + (legal % size)
export function ballsFromOvers(value, size = 6) {
  const m = /^(\d+)(?:\.(\d+))?$/.exec(String(value))
  if (!m || Number(m[2] || 0) >= size) throw Error('Invalid over notation')
  return Number(m[1]) * size + Number(m[2] || 0)
}
export const isLegal = (b) => !(b.extras?.wides || b.extras?.noballs)
const bowlerKinds = new Set([
  'bowled',
  'caught',
  'caught and bowled',
  'lbw',
  'stumped',
  'hit wicket',
])
const dismiss = (w) =>
  !['retired hurt', 'absent hurt', 'retired not out'].includes(w.kind)
export const credited = (w) => bowlerKinds.has(w.kind)
const blank = () => ({
  runs: 0,
  balls: 0,
  outs: 0,
  batInnings: 0,
  fours: 0,
  sixes: 0,
  dots: 0,
  wickets: 0,
  legal: 0,
  conceded: 0,
  bowlInnings: 0,
  catches: 0,
  stumpings: 0,
  runouts: 0,
  deliveriesBowled: 0,
})
export function scoreInnings(balls, teams, size = 6) {
  const innings = new Map(),
    lines = new Map()
  const line = (player, i, team) => {
    const key = i + '|' + player
    if (!lines.has(key))
      lines.set(key, {
        player,
        innings: i,
        team,
        opposition: teams.find((t) => t !== team),
        stat: blank(),
      })
    return lines.get(key).stat
  }
  for (const b of balls) {
    const i = b.innings,
      other = teams.find((t) => t !== b.team)
    if (!innings.has(i))
      innings.set(i, {
        team: b.team,
        innings: i,
        superOver: !!b.superOver,
        runs: 0,
        wickets: 0,
        legal: 0,
        extras: {},
        overs: [],
        falls: [],
        partnerships: [],
      })
    const s = innings.get(i)
    const a = line(b.batter, i, b.team),
      z = line(b.bowler, i, other)
    a.batInnings = 1
    if (b.nonStriker) line(b.nonStriker, i, b.team).batInnings = 1
    a.runs += b.bat
    a.balls += Number(!b.extras.wides)
    a.dots += Number(!b.extras.wides && b.total === 0)
    a.fours += Number(b.bat === 4 && !b.nonBoundary)
    a.sixes += Number(b.bat === 6 && !b.nonBoundary)
    z.bowlInnings = 1
    z.deliveriesBowled++
    z.legal += Number(isLegal(b))
    z.conceded += b.bat + (b.extras.wides || 0) + (b.extras.noballs || 0)
    s.legal += Number(isLegal(b))
    s.runs += b.total
    for (const [k, v] of Object.entries(b.extras))
      s.extras[k] = (s.extras[k] || 0) + v
    let over = s.overs.at(-1)
    if (over?.over !== b.over + 1) {
      over = { over: b.over + 1, runs: 0, wickets: 0 }
      s.overs.push(over)
    }
    over.runs += b.total
    over.cumulative = s.runs
    over.rate = ratio(s.runs, s.legal, size)
    const pair = [b.batter, b.nonStriker].filter(Boolean).sort().join(' & ')
    let stand = s.partnerships.at(-1)
    if (stand?.pair !== pair) {
      stand = { pair, runs: 0, balls: 0 }
      s.partnerships.push(stand)
    }
    stand.runs += b.total
    stand.balls += Number(isLegal(b))
    for (const w of b.wickets || []) {
      if (dismiss(w)) {
        line(w.player, i, b.team).outs++
        s.wickets++
        over.wickets++
        s.falls.push({
          player: w.player,
          score: s.runs,
          over: overs(s.legal, size),
          kind: w.kind,
        })
      }
      if (credited(w)) z.wickets++
      const fielders =
        w.kind === 'caught and bowled' ? [b.bowler] : w.fielders || []
      for (const f of fielders) {
        const fs = line(f, i, other)
        if (w.kind === 'caught' || w.kind === 'caught and bowled') fs.catches++
        if (w.kind === 'stumped') fs.stumpings++
        if (w.kind === 'run out') fs.runouts++
      }
    }
  }
  return {
    scores: [...innings.values()],
    lines: [...lines.values()].filter(
      (row) => !innings.get(row.innings).superOver,
    ),
  }
}
export function aggregate(rows) {
  const sum = blank(),
    bats = rows.filter((r) => r.stat.batInnings)
  for (const r of rows)
    for (const key of Object.keys(sum)) sum[key] += r.stat[key] || 0
  return {
    ...sum,
    matches: new Set(rows.map((r) => String(r.match))).size,
    notOuts: sum.batInnings - sum.outs,
    average: ratio(sum.runs, sum.outs),
    strikeRate: ratio(sum.runs, sum.balls, 100),
    economy: ratio(sum.conceded, sum.legal, 6),
    bowlingAverage: ratio(sum.conceded, sum.wickets),
    bowlingStrikeRate: ratio(sum.legal, sum.wickets),
    boundaryPct: ratio(4 * sum.fours + 6 * sum.sixes, sum.runs, 100),
    dotPct: ratio(sum.dots, sum.balls, 100),
    highest: bats.length ? Math.max(...bats.map((r) => r.stat.runs)) : null,
    hundreds: bats.filter((r) => r.stat.runs >= 100).length,
    doubles: bats.filter((r) => r.stat.runs >= 200).length,
    fifties: bats.filter((r) => r.stat.runs >= 50 && r.stat.runs < 100).length,
    ducks: bats.filter((r) => r.stat.outs && r.stat.runs === 0).length,
  }
}
