import { Router } from 'express'
import Joi from 'joi'
import crypto from 'node:crypto'
import {
  Match,
  Player,
  Question,
  Rules,
  Standing,
  Audit,
  User,
  Session,
  TeamInfo,
  CompetitionInfo,
  Rankings,
  Log,
  mode,
} from './db.js'
import { wrap, send, fail, found, validate, short } from './http.js'
import { normalize, publish, syncProvider } from './ingest.js'
import { staff, requireUser } from './auth.js'
export const editorial = Router()
editorial.use(requireUser, staff)
const text = short.required(),
  units = Joi.number().integer().min(0).required(),
  role = Joi.string().valid('Batter', 'Bowler', 'All-rounder', 'Wicketkeeper')
const iso = Joi.string()
  .pattern(/^\d{4}-\d{2}-\d{2}$/)
  .required()
const poolPlayer = Joi.object({
  key: text,
  name: text,
  role: role.required(),
  team: text,
  credits: Joi.number().positive().max(100).required(),
  estimate: Joi.number().min(0).max(1000).allow(null),
})
const sourceUrl = Joi.string()
  .uri({ scheme: ['https'] })
  .required()
const definitions = {
  teams: {
    model: TeamInfo,
    fields: { name: text, captain: short, coach: short, url: sourceUrl },
  },
  tournaments: {
    model: CompetitionInfo,
    fields: {
      name: text,
      season: text,
      rules: Joi.string().max(1400).required(),
      url: sourceUrl,
    },
  },
  rankings: {
    model: Rankings,
    fields: {
      format: Joi.string().valid('Test', 'ODI', 'T20I').required(),
      gender: Joi.string().valid('Men', 'Women').required(),
      category: Joi.string()
        .valid('Batting', 'Bowling', 'All-rounders', 'Teams')
        .required(),
      date: iso,
      publisher: text,
      url: sourceUrl,
      rows: Joi.array()
        .items(
          Joi.object({
            name: text,
            rank: Joi.number().integer().positive().required(),
            rating: Joi.number().min(0).required(),
            change: Joi.number().integer().allow(null),
          }),
        )
        .min(1)
        .max(150)
        .required(),
    },
  },

  players: {
    model: Player,
    fields: {
      name: text,
      role: role.required(),
      nationality: short,
      battingStyle: short,
      bowlingStyle: short,
      dob: Joi.string().isoDate(),
      teams: Joi.array().items(text).min(1).required(),
      formats: Joi.array().items(text).min(1).required(),
    },
    owned: { source: 'Editorial' },
  },
  fixtures: {
    model: Match,
    fields: {
      teams: Joi.array().items(text).length(2).unique().required(),
      format: text,
      competition: text,
      date: iso,
      venue: text,
    },
    owned: { source: 'Editorial', state: 'upcoming' },
  },
  quiz: {
    model: Question,
    fields: {
      prompt: text,
      options: Joi.array().items(text).min(2).max(6).unique().required(),
      answer: units,
      explanation: text,
      level: Joi.string()
        .valid('Starter', 'Intermediate', 'Advanced')
        .required(),
    },
  },
  standings: {
    model: Standing,
    fields: {
      competition: text,
      team: text,
      points: Joi.number().required(),
      played: units,
      nrr: Joi.number().allow(null),
      source: text,
    },
  },
  pools: {
    model: Rules,
    fields: {
      match: text,
      budget: Joi.number().positive().required(),
      teamMax: Joi.number().integer().min(1).max(11).required(),
      minimum: Joi.object()
        .pattern(role, Joi.number().integer().min(0).max(11))
        .min(1)
        .required(),
      players: Joi.array()
        .items(poolPlayer)
        .min(11)
        .max(30)
        .unique('key')
        .required(),
      source: text,
    },
  },
}
function resource(key) {
  if (!Object.hasOwn(definitions, key)) fail(404, 'Unknown editorial resource')
  return definitions[key]
}
editorial.get(
  '/records/:kind',
  wrap(async (req, res) => {
    const { model, owned } = resource(req.params.kind)
    send(
      res,
      await model
        .find(owned || {})
        .sort({ updatedAt: -1 })
        .limit(100)
        .lean(),
    )
  }),
)
async function fields(kind, body) {
  const r = resource(kind),
    v = validate(body, Joi.object(r.fields).required())
  if (kind === 'quiz' && v.answer >= v.options.length)
    fail(400, 'Answer index is outside the options')
  if (kind === 'fixtures')
    Object.assign(v, {
      ...r.owned,
      title: v.teams.join(' vs '),
      revision: crypto.randomUUID(),
      feedUpdatedAt: new Date(),
      coverage: 'Editorial fixture',
      ballsPerOver: 6,
    })
  if (kind === 'players') v.source = 'Editorial'
  if (kind === 'pools') {
    const m = await found(
      Match.findOne({ key: v.match, revision: { $exists: true } }),
      'Match not found',
    )
    if (v.players.some((p) => !m.teams.includes(p.team)))
      fail(400, 'Player team is outside the match')
    if (
      (await Player.countDocuments({
        key: { $in: v.players.map((p) => p.key) },
      })) !== v.players.length
    )
      fail(400, 'Pool contains unknown player identifiers')
    if (Object.values(v.minimum).reduce((a, b) => a + b, 0) > 11)
      fail(400, 'Role minimums exceed eleven')
  }
  return v
}
const audit = (req, action, id) =>
  Audit.create({
    user: req.user._id,
    action: action + ' ' + req.params.kind,
    record: String(id),
  })
editorial.post(
  '/records/:kind',
  wrap(async (req, res) => {
    const kind = req.params.kind,
      r = resource(kind),
      v = await fields(kind, req.body)
    if (['quiz', 'fixtures', 'players'].includes(kind))
      v.key = 'desk-' + crypto.randomUUID()
    const doc = await r.model.create(v)
    await audit(req, 'Created', doc._id)
    res.status(201)
    send(res, doc)
  }),
)
editorial.put(
  '/records/:kind/:id',
  wrap(async (req, res) => {
    const kind = req.params.kind,
      r = resource(kind),
      v = await fields(kind, req.body)
    const doc = await found(
      r.model.findOneAndUpdate(
        { _id: req.params.id, ...r.owned },
        { $set: v },
        { returnDocument: 'after', runValidators: true },
      ),
      'Editable record not found',
    )
    await audit(req, 'Updated', doc._id)
    send(res, doc)
  }),
)
editorial.delete(
  '/records/:kind/:id',
  wrap(async (req, res) => {
    if (req.user.role !== 'admin') fail(403, 'Administrator access required')
    const r = resource(req.params.kind)
    await found(
      r.model.findOneAndDelete({ _id: req.params.id, ...r.owned }),
      'Editable record not found',
    )
    await audit(req, 'Deleted', req.params.id)
    res.sendStatus(204)
  }),
)
editorial.get(
  '/users',
  wrap(async (req, res) => {
    if (req.user.role !== 'admin') fail(403, 'Administrator access required')
    send(
      res,
      await User.find()
        .select('name email role createdAt')
        .sort({ createdAt: -1 })
        .limit(100)
        .lean(),
    )
  }),
)
editorial.patch(
  '/users/:id',
  wrap(async (req, res) => {
    if (req.user.role !== 'admin') fail(403, 'Administrator access required')
    const v = validate(
      req.body,
      Joi.object({
        role: Joi.string().valid('user', 'editor', 'admin').required(),
      }),
    )
    if (req.user.id === req.params.id)
      fail(400, 'Use a different administrator account for this change')
    const u = await found(
      User.findByIdAndUpdate(
        req.params.id,
        { $set: { role: v.role } },
        { returnDocument: 'after' },
      ).select('name email role'),
    )
    await Session.deleteMany({ user: u._id })
    await Audit.create({
      user: req.user._id,
      action: 'Changed account role to ' + v.role,
      record: u.id,
    })
    send(res, u)
  }),
)

editorial.post(
  '/import',
  wrap(async (req, res) => {
    if (req.user.role !== 'admin') fail(403, 'Administrator access required')
    if (mode !== 'production')
      fail(
        409,
        'Use the historical or production workspace for real match imports',
      )
    const v = validate(
      req.body,
      Joi.object({
        id: Joi.string()
          .pattern(/^\d{1,30}$/)
          .required(),
        record: Joi.object().required(),
      }),
    )
    let imported
    try {
      imported = normalize(v.record, v.id)
    } catch (e) {
      fail(400, e.message)
    }
    const m = await publish(imported)
    await Log.create({ job: 'cricsheet', status: 'ok', detail: v.id })
    await Audit.create({
      user: req.user._id,
      action: 'Imported Cricsheet match',
      record: m.key,
    })
    req.app
      .get('io')
      .to('match:' + m.key)
      .emit('match:score:update', m)
    send(res, { key: m.key, title: m.title })
  }),
)
editorial.post(
  '/sync',
  wrap(async (req, res) => {
    if (req.user.role !== 'admin') fail(403, 'Administrator access required')
    if (
      mode !== 'production' ||
      process.env.CRICKET_PROVIDER !== 'cricketdata' ||
      !process.env.CRICKET_API_KEY
    )
      fail(503, 'Configure CricketData in production before starting a sync')
    send(res, await syncProvider(req.app.get('notifyMatch')))
  }),
)
