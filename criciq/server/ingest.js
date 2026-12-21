import crypto from 'node:crypto'
import Joi from 'joi'
import { Player, Match, Ball, Line, Lease, Log, mode } from './db.js'
import { scoreInnings, ballsFromOvers } from './cricket.js'
const digest = (data) =>
  crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex')
const count = Joi.number().integer().min(0).required()
const extras = Joi.object(
  Object.fromEntries(
    ['wides', 'noballs', 'byes', 'legbyes', 'penalty'].map((k) => [
      k,
      Joi.number().integer().min(0),
    ]),
  ),
)
const ballSchema = Joi.object({
  batter: Joi.string().required(),
  bowler: Joi.string().required(),
  non_striker: Joi.string().required(),
  runs: Joi.object({
    batter: count,
    extras: count,
    total: count,
    non_boundary: Joi.boolean(),
  }).required(),
  extras,
  wickets: Joi.array().items(
    Joi.object({
      kind: Joi.string().required(),
      player_out: Joi.string().required(),
      fielders: Joi.array().items(
        Joi.object({ name: Joi.string().required() }).unknown(),
      ),
    }).unknown(),
  ),
}).unknown()
const schema = Joi.object({
  info: Joi.object({
    teams: Joi.array().items(Joi.string()).length(2).unique().required(),
    dates: Joi.array().items(Joi.string().isoDate()).min(1).required(),
    match_type: Joi.string().required(),
    balls_per_over: Joi.number().integer().min(1).max(12).required(),
    registry: Joi.object({
      people: Joi.object().pattern(/.*/, Joi.string()).required(),
    }).unknown(),
    players: Joi.object().pattern(/.*/, Joi.array().items(Joi.string())),
  })
    .unknown()
    .required(),
  innings: Joi.array()
    .items(
      Joi.object({
        team: Joi.string().required(),
        overs: Joi.array()
          .items(
            Joi.object({
              over: count,
              deliveries: Joi.array().items(ballSchema).min(1).required(),
            }).unknown(),
          )
          .required(),
      }).unknown(),
    )
    .required(),
}).unknown()
export function normalize(raw, id, source = 'Cricsheet') {
  const { error } = schema.validate(raw, { convert: false })
  if (error) throw Error(error.details[0].message)
  const { info, innings } = raw
  if (!/^[\w-]{1,100}$/.test(id)) throw Error('Invalid source match identifier')
  const prefix = source === 'Demo' ? 'demo' : 'cs'
  const names = new Map(),
    squads = {}
  const identify = (name, team) => {
    const registry = info.registry?.people?.[name]
    const key = prefix + '-' + (registry || digest([id, name]).slice(0, 20))
    if (!names.has(key)) names.set(key, { key, name, team })
    return key
  }
  for (const [team, players] of Object.entries(info.players || {}))
    squads[team] = players.map((name) => identify(name, team))
  const format =
    info.event?.name === 'Indian Premier League'
      ? 'IPL'
      : info.match_type === 'T20' && info.team_type === 'international'
        ? 'T20I'
        : info.match_type
  const competition = info.event?.name || ''
  const balls = []
  for (const [i, inning] of innings.entries()) {
    const team = inning.team,
      other = info.teams.find((t) => t !== team)
    if (!info.teams.includes(team)) throw Error('Unknown innings team')
    const oversSeen = new Set()
    for (const o of inning.overs) {
      if (oversSeen.has(o.over)) throw Error('Duplicate over')
      oversSeen.add(o.over)
      for (const d of o.deliveries) {
        const extras = d.extras || {}
        if (
          d.runs.total !== d.runs.extras + d.runs.batter ||
          Object.values(extras).reduce((a, v) => a + v, 0) !== d.runs.extras
        )
          throw Error('Delivery runs do not reconcile')
        balls.push({
          seq: balls.length,
          innings: i + 1,
          over: o.over,
          team,
          batter: identify(d.batter, team),
          nonStriker: identify(d.non_striker, team),
          bowler: identify(d.bowler, other),
          bat: d.runs.batter,
          total: d.runs.total,
          extras,
          nonBoundary: d.runs.non_boundary || false,
          superOver: !!inning.super_over,
          wickets: (d.wickets || []).map((w) => ({
            kind: w.kind,
            player: identify(w.player_out, team),
            fielders: (w.fielders || []).map((f) => identify(f.name, other)),
          })),
        })
      }
    }
  }
  const { scores, lines } = scoreInnings(balls, info.teams, info.balls_per_over)
  for (const [i, s] of scores.entries()) {
    const inn = innings[s.innings - 1],
      penalty = inn.penalty_runs
    if (penalty?.pre || penalty?.post) {
      const extra = (penalty.pre || 0) + (penalty.post || 0)
      s.runs += extra
      s.extras.penalty = (s.extras.penalty || 0) + extra
      for (const o of s.overs) o.cumulative += penalty.pre || 0
    }
    Object.assign(scores[i], {
      declared: !!inn.declared,
      target: inn.target || null,
    })
  }
  const outcome = info.outcome || {},
    margin = Object.entries(outcome.by || {})[0]
  const result = outcome.winner
    ? outcome.winner +
      ' won' +
      (margin ? ' by ' + margin[1] + ' ' + margin[0] : '') +
      (outcome.method ? ' (' + outcome.method + ')' : '')
    : outcome.result || ''
  const match = {
    key: prefix + '-' + id,
    title: info.teams.join(' vs '),
    teams: info.teams,
    date: info.dates[0],
    competition,
    format,
    venue: info.venue || '',
    state: 'recent',
    result,
    source,
    scores,
    squads,
    ballsPerOver: info.balls_per_over,
    toss: info.toss ? info.toss.winner + ' chose to ' + info.toss.decision : '',
    playerOfMatch: info.player_of_match || [],
    coverage: 'Delivery-level match record',
  }
  return {
    match,
    players: [...names.values()],
    balls,
    lines,
    gender: info.gender,
  }
}
async function bulk(model, items, filter) {
  for (let i = 0; i < items.length; i += 500)
    await model.bulkWrite(
      items.slice(i, i + 500).map((doc) => ({
        updateOne: {
          filter: filter(doc),
          update: { $set: doc },
          upsert: true,
        },
      })),
    )
}
export async function publish(record) {
  const { match, players, balls, lines, gender } = record
  if ((match.source === 'Demo') !== (mode === 'demo'))
    throw Error('Source does not match database mode')
  const revision = digest([match, balls])
  const base = await Match.findOneAndUpdate(
    { key: match.key },
    { $setOnInsert: { key: match.key } },
    { upsert: true, returnDocument: 'after' },
  )
  if (base.revision === revision) return base
  if (players.length)
    await Player.bulkWrite(
      players.map(({ key, name, team }) => ({
        updateOne: {
          filter: { key },
          update: {
            $set: {
              key,
              name,
              source: match.source,
              ...(gender ? { gender } : {}),
            },
            $addToSet: { teams: team, formats: match.format },
          },
          upsert: true,
        },
      })),
    )
  const common = { match: base._id, revision }
  await bulk(
    Ball,
    balls.map((b) => ({ ...b, ...common })),
    (d) => ({ ...common, seq: d.seq }),
  )
  await bulk(
    Line,
    lines.map((l) => ({
      ...l,
      ...common,
      date: match.date,
      format: match.format,
      competition: match.competition,
      venue: match.venue,
    })),
    (d) => ({ ...common, player: d.player, innings: d.innings }),
  )
  const prior = base.revision || { $exists: false }
  const updated = await Match.findOneAndUpdate(
    { _id: base._id, revision: prior },
    { $set: { ...match, revision, feedUpdatedAt: new Date() } },
    { returnDocument: 'after' },
  )
  if (updated) return updated
  const winner = await Match.findById(base._id)
  if (winner.revision === revision) return winner
  throw Error('Concurrent match revision changed. Retry the import.')
}
export function providerMatch(row) {
  if (
    typeof row.id !== 'string' ||
    !Array.isArray(row.teams) ||
    row.teams.length !== 2 ||
    !row.teams.every((t) => typeof t === 'string') ||
    typeof row.status !== 'string'
  )
    throw Error('Unexpected provider match')
  const scores = (row.score || []).map((s, i) => {
    if (
      !Number.isInteger(s.r) ||
      s.r < 0 ||
      !Number.isInteger(s.w) ||
      s.w < 0 ||
      typeof s.inning !== 'string'
    )
      throw Error('Invalid provider score')
    return {
      team: s.inning,
      innings: i + 1,
      runs: s.r,
      wickets: s.w,
      legal: s.o == null ? null : ballsFromOvers(s.o),
    }
  })
  return {
    key: 'cd-' + row.id,
    title: row.name || row.teams.join(' vs '),
    teams: row.teams,
    state:
      row.matchEnded === true
        ? 'recent'
        : row.matchStarted === false
          ? 'upcoming'
          : row.matchStarted === true
            ? 'live'
            : 'unknown',
    format: String(row.matchType || '').toUpperCase(),
    date: String(row.date || '').slice(0, 10),
    competition: '',
    venue: row.venue || '',
    scores,
    result: row.status,
    source: 'CricketData',
    coverage: 'Provider innings summaries',
    ballsPerOver: 6,
  }
}
export async function syncProvider(onMatch = () => {}) {
  if (
    mode !== 'production' ||
    process.env.CRICKET_PROVIDER !== 'cricketdata' ||
    !process.env.CRICKET_API_KEY
  )
    throw Error('Configure CricketData in production mode')
  const interval =
    Math.max(1, Number(process.env.SYNC_INTERVAL_MINUTES) || 30) * 60000
  const owner = crypto.randomUUID()
  try {
    await Lease.findOneAndUpdate(
      { key: 'live-sync', until: { $lte: new Date() } },
      {
        $set: {
          owner,
          until: new Date(Date.now() + Math.max(interval, 180000)),
        },
      },
      { upsert: true },
    )
  } catch (e) {
    if (e.code === 11000) return { skipped: true }
    throw e
  }
  let offset = 0,
    quota,
    count = 0
  try {
    do {
      const url = new URL('https://api.cricapi.com/v1/currentMatches')
      url.search = new URLSearchParams({
        apikey: process.env.CRICKET_API_KEY,
        offset,
      })
      let response
      for (let retry = 0; retry < 3; retry++) {
        try {
          response = await fetch(url, { signal: AbortSignal.timeout(8000) })
          if (response.status < 500) break
        } catch {
          if (retry === 2) throw Error('Provider connection failed')
        }
        await new Promise((r) => setTimeout(r, 500 * 2 ** retry))
      }
      if (!response?.ok)
        throw Error('Provider HTTP ' + (response?.status || 'failure'))
      const body = await response.json()
      if (body.status !== 'success' || !Array.isArray(body.data))
        throw Error('Provider declined the request')
      quota = { used: body.info?.hitsToday, limit: body.info?.hitsLimit }
      for (const row of body.data) {
        const m = providerMatch(row),
          revision = digest(m)
        const prev = await Match.findOne({ key: m.key }).lean()
        const doc = await Match.findOneAndUpdate(
          { key: m.key },
          { $set: { ...m, revision, feedUpdatedAt: new Date() } },
          { upsert: true, returnDocument: 'after' },
        )
        if (prev?.revision !== revision) await onMatch(doc, prev)
        count++
      }
      offset += body.data.length
      if (
        !body.data.length ||
        offset >= Number(body.info?.totalRows || 0) ||
        quota.used >= quota.limit
      )
        break
    } while (offset < 250)
    await Log.create({
      job: 'cricketdata',
      status: 'ok',
      detail: count + ' snapshots',
      quota,
    })
    return { count, quota }
  } catch (e) {
    await Log.create({
      job: 'cricketdata',
      status: 'failed',
      detail: e.message.slice(0, 120),
      quota,
    })
    throw e
  }
}
