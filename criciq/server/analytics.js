import { Line, Match, Player } from './db.js'
import { aggregate, round } from './cricket.js'
export function filters(query) {
  const f = {}
  for (const key of ['format', 'competition', 'venue', 'opposition', 'team'])
    if (typeof query[key] === 'string' && query[key]) f[key] = query[key]
  if (query.from || query.to) {
    f.date = {}
    for (const [key, op] of [
      ['from', '$gte'],
      ['to', '$lte'],
    ])
      if (query[key]) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(query[key]))
          throw Object.assign(Error('Use an ISO date'), { status: 400 })
        f.date[op] = query[key]
      }
  }
  return f
}
export async function activeLines(query = {}, ids = []) {
  const filter = filters(query)
  if (ids.length) filter.player = { $in: ids }
  return Line.aggregate([
    { $match: filter },
    {
      $lookup: {
        from: Match.collection.name,
        localField: 'match',
        foreignField: '_id',
        as: 'record',
        pipeline: [{ $project: { revision: 1, key: 1 } }],
      },
    },
    {
      $match: {
        $expr: {
          $eq: ['$revision', { $arrayElemAt: ['$record.revision', 0] }],
        },
      },
    },
    { $set: { matchKey: { $arrayElemAt: ['$record.key', 0] } } },
    { $project: { record: 0 } },
    { $sort: { date: 1, match: 1, innings: 1 } },
  ])
}
export function summarize(rows, query = {}) {
  const grouped = new Map()
  for (const r of rows) {
    if (!grouped.has(r.player)) grouped.set(r.player, [])
    grouped.get(r.player).push(r)
  }
  return [...grouped].map(([key, all]) => {
    const n = Math.min(10000, Math.max(0, Number(query.recent) || 0))
    const batting = all.filter((r) => r.stat.batInnings)
    const history = n
      ? query.window === 'first'
        ? batting.slice(0, n)
        : batting.slice(-n)
      : all
    return {
      key,
      stats: aggregate(history),
      history: history.map((r) => ({
        matchKey: r.matchKey,
        competition: r.competition,
        date: r.date,
        team: r.team,
        opposition: r.opposition,
        venue: r.venue,
        format: r.format,
        innings: r.innings,
        ...r.stat,
      })),
    }
  })
}
export async function leaderboard(query) {
  const data = summarize(await activeLines(query), query)
  const people = await Player.find({ key: { $in: data.map((p) => p.key) } })
    .select('key name role teams')
    .lean()
  const byId = new Map(people.map((p) => [p.key, p]))
  const metric = ['wickets', 'runs', 'sixes', 'fours'].includes(query.metric)
    ? query.metric
    : 'runs'
  return data
    .map((p) => ({ ...byId.get(p.key), stats: p.stats }))
    .sort(
      (a, b) =>
        b.stats[metric] - a.stats[metric] || a.name.localeCompare(b.name),
    )
}
export function formIndex(rows, population) {
  const recent = rows.filter((r) => r.batInnings).slice(-5)
  const peers = population.filter(
    (p) => p.stats.batInnings >= 5 && p.stats.balls > 0,
  )
  if (recent.length < 5 || peers.length < 5)
    return { value: null, sample: recent.length }
  const denom = 15,
    runs = recent.reduce((a, r, i) => a + (r.runs * (i + 1)) / denom, 0),
    strike =
      (recent.reduce((a, r) => a + r.runs, 0) * 100) /
      recent.reduce((a, r) => a + r.balls, 0)
  if (!Number.isFinite(strike)) return { value: null, sample: recent.length }
  const percentile = (metric, val) =>
    peers.filter((p) => metric(p.stats) <= val).length / peers.length
  return {
    value: round(
      100 *
        (0.7 * percentile((s) => s.runs / s.batInnings, runs) +
          0.3 * percentile((s) => s.strikeRate, strike)),
    ),
    sample: 5,
    peers: peers.length,
  }
}
export function similar(key, people) {
  const target = people.find((p) => p.key === key)
  if (!target?.role) return []
  const bowling = target.role === 'Bowler',
    keys = bowling
      ? ['economy', 'bowlingStrikeRate', 'bowlingAverage']
      : ['average', 'strikeRate', 'boundaryPct', 'dotPct']
  const pool = people.filter(
    (p) =>
      p.role === target.role &&
      (bowling ? p.stats.legal >= 60 : p.stats.batInnings >= 5) &&
      keys.every((k) => Number.isFinite(p.stats[k])),
  )
  if (pool.length < 3 || !pool.includes(target)) return []
  const moments = keys.map((k) => {
    const mean = pool.reduce((s, p) => s + p.stats[k], 0) / pool.length
    return [
      mean,
      Math.sqrt(
        pool.reduce((s, p) => s + (p.stats[k] - mean) ** 2, 0) / pool.length,
      ),
    ]
  })
  const distance = (p) =>
    Math.sqrt(
      keys.reduce(
        (s, k, i) =>
          s +
          (moments[i][1]
            ? ((target.stats[k] - p.stats[k]) / moments[i][1]) ** 2
            : 0),
        0,
      ),
    )
  return pool
    .filter((p) => p !== target)
    .map((p) => ({
      key: p.key,
      name: p.name,
      distance: round(distance(p)),
      features: Object.fromEntries(keys.map((k) => [k, p.stats[k]])),
    }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 5)
}
