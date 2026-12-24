import { Router } from 'express'
import { attachPhotos, photos } from './player-photos.js'
import Fuse from 'fuse.js'
import { CompetitionInfo, TeamInfo, Rankings } from './db.js'
import { teamStats } from './team-stats.js'
import { predictPlayer } from './player-prediction.js'
import { modelInfo, predict } from './predict.js'
import { Match, Player, Ball, Article, Standing, mode } from './db.js'
import {
  activeLines,
  summarize,
  leaderboard,
  formIndex,
  similar,
} from './analytics.js'
import { aggregate, credited, ratio } from './cricket.js'
import { wrap, send, page, found, fail, literalRegex } from './http.js'
export const catalog = Router()
catalog.use('/players', photos)
const published = { revision: { $exists: true } }
const listFields =
  'key title teams competition format state venue date result scores.team scores.runs scores.wickets scores.legal scores.innings ballsPerOver source feedUpdatedAt'
const teamKey = (t) => encodeURIComponent(t)
const recentSort = { date: -1, key: 1 }
let cachedRanking = new Map(),
  version = ''
async function ranking(q) {
  const stamp =
    (
      await Match.findOne(published)
        .sort({ updatedAt: -1 })
        .select('updatedAt')
        .lean()
    )?.updatedAt?.toISOString() || ''
  if (stamp !== version) {
    cachedRanking.clear()
    version = stamp
  }
  const key = JSON.stringify(q)
  if (!cachedRanking.has(key)) {
    if (cachedRanking.size >= 48) cachedRanking.clear()
    cachedRanking.set(
      key,
      leaderboard(q).catch((e) => {
        cachedRanking.delete(key)
        throw e
      }),
    )
  }
  return cachedRanking.get(key)
}
catalog.get(
  '/dashboard',
  wrap(async (req, res) => {
    const q = req.query.format ? { format: req.query.format } : {}
    const f = { ...published, ...q }
    const [
      live,
      upcoming,
      recent,
      leaders,
      news,
      playerCount,
      matchCount,
      formats,
      competitions,
      liveCount,
    ] = await Promise.all([
      Match.find({ ...f, state: 'live' })
        .sort(recentSort)
        .select(listFields)
        .limit(6)
        .lean(),
      Match.find({ ...f, state: 'upcoming' })
        .sort({ date: 1 })
        .select(listFields)
        .limit(4)
        .lean(),
      Match.find({ ...f, state: 'recent' })
        .sort(recentSort)
        .select(listFields)
        .limit(4)
        .lean(),
      ranking(q),
      Article.find().sort({ date: -1 }).limit(3).lean(),
      Player.countDocuments(q.format ? { formats: q.format } : {}),
      Match.countDocuments(f),
      Match.distinct('format', published),
      Match.distinct('competition', f),
      Match.countDocuments({ ...f, state: 'live' }),
    ])
    send(res, {
      live,
      liveCount,
      upcoming,
      recent,
      leaders: leaders.slice(0, 5),
      news,
      formats,
      competitions: competitions.filter(Boolean),
      playerCount,
      matchCount,
      mode,
    })
  }),
)
catalog.get(
  '/players',
  wrap(async (req, res) => {
    const { limit, skip, page: num } = page(req.query)
    const q = {}
    for (const [param, key] of Object.entries({
      role: 'role',
      team: 'teams',
      format: 'formats',
      gender: 'gender',
      country: 'nationality',
    }))
      if (req.query[param]) q[key] = req.query[param]
    if (req.query.q)
      q.name = { $regex: literalRegex(req.query.q), $options: 'i' }
    const metrics = ['runs', 'wickets', 'sixes', 'highest', 'matches']
    const sort = req.query.sort
    const withStats = req.query.include === 'stats' || metrics.includes(sort)
    const leaders = withStats
      ? await ranking(q.formats ? { format: q.formats } : {})
      : []
    const stats = new Map(leaders.map((p) => [p.key, p.stats]))
    let list = Player.find(q)
      .sort({ name: 1, key: 1 })
      .skip(skip)
      .limit(limit)
      .lean()
    if (metrics.includes(sort)) {
      // Rank the full filtered roster, including players without a scored innings.
      const keys = await Player.find(q)
        .sort({ name: 1, key: 1 })
        .select('key')
        .lean()
      keys.sort(
        (a, b) =>
          (stats.get(b.key)?.[sort] ?? -1) - (stats.get(a.key)?.[sort] ?? -1),
      )
      const order = keys.slice(skip, skip + limit).map((p) => p.key)
      list = Player.find({ key: { $in: order } })
        .lean()
        .then((rows) =>
          rows.sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key)),
        )
    }
    const [data, total, teams, formats, roles] = await Promise.all([
      list,
      Player.countDocuments(q),
      Player.distinct('teams'),
      Player.distinct('formats'),
      Player.distinct('role'),
    ])
    if (withStats) {
      for (const p of data) p.stats = stats.get(p.key) || null
      await attachPhotos(data, req.user)
    }
    send(res, data, { total, page: num, limit, teams, formats, roles })
  }),
)
catalog.get(
  ['/players/:key', '/players/:key/:section'],
  wrap(async (req, res) => {
    const p = await found(
      Player.findOne({ key: req.params.key }).lean(),
      'Player not found',
    )
    const { format = p.formats[0], ...q } = req.query
    const all = await activeLines(q, [p.key])
    const combined = format === 'all'
    const rows = combined ? all : all.filter((r) => r.format === format),
      summary = summarize(rows, q)[0] || { stats: null, history: [] }
    const peers = await ranking(combined ? {} : { format })
    const form = formIndex(summary.history, peers),
      dna = similar(p.key, peers)
    await attachPhotos([p], req.user)
    const result = {
      ...p,
      ...summary,
      byFormat: p.formats.map((name) => {
        const lines = all.filter((r) => r.format === name)
        return { format: name, stats: lines.length ? aggregate(lines) : null }
      }),
      selectedFormat: format,
      form,
      similar: dna,
    }
    const sections = {
      stats: summary.stats,
      history: summary.history,
      form,
      similar: dna,
    }
    if (req.params.section && !Object.hasOwn(sections, req.params.section))
      fail(404, 'Unknown player section')
    send(res, req.params.section ? sections[req.params.section] : result, {
      coverage: 'Recorded deliveries in matching imported innings',
      sample: rows.length,
    })
  }),
)
catalog.get(
  ['/compare', '/analytics/custom'],
  wrap(async (req, res) => {
    const ids = [
      ...new Set(
        String(req.query.players || '')
          .split(',')
          .filter(Boolean),
      ),
    ]
    if (ids.length < (req.path === '/compare' ? 2 : 1) || ids.length > 4)
      fail(400, 'Select up to four distinct players')
    const players = await Player.find({ key: { $in: ids } }).lean()
    if (players.length !== ids.length) fail(404, 'Player not found')
    const summaries = summarize(await activeLines(req.query, ids), req.query)
    const peers = req.query.format
      ? (await ranking({ format: req.query.format })).filter(
          (p) =>
            p.stats.batInnings >= 5 &&
            ['average', 'strikeRate', 'boundaryPct', 'dotPct'].every((k) =>
              Number.isFinite(p.stats[k]),
            ),
        )
      : []
    const data = ids.map((key) => {
      const summary = summaries.find((s) => s.key === key) || {
        stats: null,
        history: [],
      }
      const s = summary.stats
      const percentiles =
        peers.length >= 5 &&
        s?.batInnings >= 5 &&
        ['average', 'strikeRate', 'boundaryPct', 'dotPct'].every((k) =>
          Number.isFinite(s[k]),
        )
          ? ['average', 'strikeRate', 'boundaryPct', 'dotPct'].map((k) =>
              Math.round(
                (100 *
                  peers.filter((p) =>
                    k === 'dotPct' ? p.stats[k] >= s[k] : p.stats[k] <= s[k],
                  ).length) /
                  peers.length,
              ),
            )
          : null
      return { ...players.find((p) => p.key === key), ...summary, percentiles }
    })
    send(res, data, { coverage: 'Imported match innings', filters: req.query })
  }),
)
catalog.get(
  ['/analytics', '/rankings', '/leaderboards'],
  wrap(async (req, res) => {
    const rows = await ranking(req.query),
      p = page(req.query)
    send(res, rows.slice(p.skip, p.skip + p.limit), {
      total: rows.length,
      coverage: 'CricIQ leaderboard across recorded deliveries',
      page: p.page,
    })
  }),
)
catalog.get(
  '/analytics/matchup',
  wrap(async (req, res) => {
    const { batter, bowler, format, venue } = req.query
    if (!batter || !bowler || batter === bowler)
      fail(400, 'Choose a batter and a different bowler')
    const rows = await Ball.aggregate([
      { $match: { batter, bowler, superOver: { $ne: true } } },
      {
        $lookup: {
          from: Match.collection.name,
          localField: 'match',
          foreignField: '_id',
          as: 'm',
        },
      },
      { $unwind: '$m' },
      {
        $match: {
          $expr: { $eq: ['$revision', '$m.revision'] },
          ...(format ? { 'm.format': format } : {}),
          ...(venue ? { 'm.venue': venue } : {}),
        },
      },
      {
        $project: {
          bat: 1,
          total: 1,
          extras: 1,
          wickets: 1,
          nonBoundary: 1,
          date: '$m.date',
          venue: '$m.venue',
          format: '$m.format',
          over: 1,
        },
      },
    ])
    const balls = rows.filter((r) => !r.extras?.wides).length,
      runs = rows.reduce((s, r) => s + r.bat, 0)
    send(res, {
      deliveries: rows.length,
      balls,
      runs,
      dismissals: rows
        .flatMap((r) => r.wickets)
        .filter((w) => w.player === batter && credited(w)).length,
      strikeRate: ratio(runs, balls, 100),
      dotPct: ratio(rows.filter((r) => r.total === 0).length, balls, 100),
      fours: rows.filter((r) => r.bat === 4 && !r.nonBoundary).length,
      sixes: rows.filter((r) => r.bat === 6 && !r.nonBoundary).length,
      smallSample: balls < 30,
      venues: [...new Set(rows.map((r) => r.venue))],
      formats: [...new Set(rows.map((r) => r.format))],
    })
  }),
)
catalog.get(
  ['/matches', '/matches/live', '/matches/upcoming', '/matches/recent'],
  wrap(async (req, res) => {
    const state = req.path.split('/')[2] || req.query.state,
      p = page(req.query),
      q = { ...published }
    if (state) q.state = state
    if (req.query.format) q.format = req.query.format
    const [data, total] = await Promise.all([
      Match.find(q)
        .sort(state === 'upcoming' ? { date: 1 } : recentSort)
        .skip(p.skip)
        .limit(p.limit)
        .select(listFields)
        .lean(),
      Match.countDocuments(q),
    ])
    send(res, data, { total })
  }),
)
catalog.get(
  ['/matches/:key', '/matches/:key/scorecard', '/matches/:key/commentary'],
  wrap(async (req, res) => {
    const m = await found(
      Match.findOne({ key: req.params.key, ...published }).lean(),
      'Match not found',
    )
    const history = await Ball.find({ match: m._id, revision: m.revision })
      .sort({ seq: -1 })
      .limit(120)
      .lean()
    const people = await Player.find({
      key: {
        $in: [
          ...new Set([
            ...Object.values(m.squads || {}).flat(),
            ...history.flatMap((b) => [b.batter, b.bowler, b.nonStriker]),
          ]),
        ],
      },
    })
      .select('key name')
      .lean()
    const names = Object.fromEntries(people.map((p) => [p.key, p.name]))
    const { Line } = await import('./db.js')
    const lines = await Line.find({ match: m._id, revision: m.revision })
      .select('player innings stat team')
      .lean()
    send(
      res,
      { ...m, names, lines, commentary: history },
      { coverage: m.coverage },
    )
  }),
)
catalog.get(
  ['/teams', '/tournaments'],
  wrap(async (req, res) => {
    const field = req.path === '/teams' ? 'teams' : 'competition'
    const rows = await Match.aggregate([
      { $match: published },
      { $unwind: '$' + field },
      { $match: { [field]: { $ne: '' } } },
      {
        $group: {
          _id: '$' + field,
          matches: { $sum: 1 },
          formats: { $addToSet: '$format' },
        },
      },
      { $sort: { _id: 1 } },
    ])
    const extra = await (
      field === 'teams' ? TeamInfo : CompetitionInfo
    ).distinct('name')
    const known = new Set(rows.map((r) => r._id))
    for (const name of extra)
      if (!known.has(name)) rows.push({ _id: name, matches: 0, formats: [] })
    send(
      res,
      rows.map((r) => ({
        name: r._id,
        key: teamKey(r._id),
        matches: r.matches,
        formats: r.formats,
      })),
    )
  }),
)
catalog.get(
  [
    '/teams/:name',
    '/teams/:name/stats',
    '/tournaments/:name',
    '/tournaments/:name/standings',
    '/tournaments/:name/fixtures',
  ],
  wrap(async (req, res) => {
    const team = req.path.startsWith('/teams'),
      name = req.params.name
    const f = { ...published, [team ? 'teams' : 'competition']: name }
    const matches = await Match.find(f)
      .sort(recentSort)
      .select(listFields)
      .limit(100)
      .lean()
    const info = await (team ? TeamInfo : CompetitionInfo)
      .findOne({ name })
      .lean()
    if (!matches.length && !info) fail(404, 'No matching records')
    const squad = team
      ? await Player.find({ teams: name })
          .sort({ name: 1 })
          .select('key name role')
          .lean()
      : []
    const standings = team
      ? []
      : await Standing.find({ competition: name })
          .sort({ points: -1, nrr: -1 })
          .lean()
    send(res, {
      name,
      matches,
      squad,
      standings,
      info,
      stats: team ? teamStats(name, matches) : null,
    })
  }),
)
catalog.get(
  '/news',
  wrap(async (req, res) => {
    const f = {},
      p = page(req.query)
    if (req.query.category) f.category = req.query.category
    if (req.query.q)
      f.title = { $regex: literalRegex(req.query.q), $options: 'i' }
    send(
      res,
      await Article.find(f)
        .sort({ date: -1 })
        .select('-edits')
        .skip(p.skip)
        .limit(p.limit)
        .lean(),
      {
        total: await Article.countDocuments(f),
        categories: await Article.distinct('category'),
      },
    )
  }),
)
catalog.get(
  '/news/:key',
  wrap(async (req, res) =>
    send(
      res,
      await found(
        Article.findOne({ key: req.params.key }).select('-edits').lean(),
      ),
    ),
  ),
)
catalog.get(
  '/search/autocomplete',
  wrap(async (req, res) => {
    const q = String(req.query.q || '')
      .trim()
      .slice(0, 100)
    if (!q) return send(res, [])
    const pattern = { $regex: literalRegex(q.slice(0, 2)), $options: 'i' }
    const [players, matches, news, teams] = await Promise.all([
      Player.find({ name: pattern }).limit(200).select('key name').lean(),
      Match.find({ ...published, title: pattern })
        .sort(recentSort)
        .limit(40)
        .select('key title')
        .lean(),
      Article.find({ title: pattern }).limit(30).lean(),
      Match.distinct('teams', published),
    ])
    const pool = [
      ...players.map((p) => ({
        title: p.name,
        type: 'Player',
        href: '/players/' + p.key,
      })),
      ...matches.map((m) => ({
        title: m.title,
        type: 'Match',
        href: '/matches/' + m.key,
      })),
      ...news.map((n) => ({
        title: n.title,
        type: 'News',
        href: '/news/' + n.key,
      })),
      ...teams.map((t) => ({
        title: t,
        type: 'Team',
        href: '/teams/' + teamKey(t),
      })),
    ]
    send(
      res,
      new Fuse(pool, { keys: ['title'], threshold: 0.45 })
        .search(q)
        .slice(0, 8)
        .map((r) => r.item),
    )
  }),
)
catalog.post(
  '/ai/ask',
  wrap(async (req, res) => {
    const metric = req.body.metric
    if (!['runs', 'wickets', 'sixes'].includes(metric))
      fail(422, 'Choose a supported statistical question')
    const format = typeof req.body.format === 'string' ? req.body.format : ''
    const [top] = await ranking({ metric, format })
    send(res, {
      answer: top
        ? top.name +
          ' leads the covered sample with ' +
          top.stats[metric] +
          ' ' +
          metric +
          ' across ' +
          top.stats.matches +
          ' recorded matches.'
        : 'No matching innings are available.',
      format,
      source: 'CricIQ delivery statistics',
      method: 'Read-only leaderboard query',
    })
  }),
)
catalog.get('/ai/models', (_req, res) => send(res, modelInfo()))
catalog.post(
  '/ai/predict/match',
  wrap(async (req, res) => send(res, await predict(req.body))),
)
catalog.post(
  '/ai/predict/player',
  wrap(async (req, res) => send(res, await predictPlayer(req.body))),
)

catalog.get(
  '/rankings/snapshots',
  wrap(async (req, res) => {
    const {
      format = 'ODI',
      category = 'Batting',
      gender = 'Men',
      date,
    } = req.query
    const f = { format, category, gender }
    const dates = (await Rankings.distinct('date', f)).sort().reverse()
    send(
      res,
      await Rankings.findOne({ ...f, date: date || dates[0] || '' }).lean(),
      { dates },
    )
  }),
)
