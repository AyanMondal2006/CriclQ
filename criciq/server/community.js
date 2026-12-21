import { Router } from 'express'
import crypto from 'node:crypto'
import Joi from 'joi'
import {
  Article,
  Attempt,
  Audit,
  Log,
  Match,
  Notice,
  Player,
  Question,
  Rules,
  Saved,
  User,
  mode,
} from './db.js'
import { requireUser, staff } from './auth.js'
import { wrap, fail, found, validate, short, send } from './http.js'
import { optimize, validateSquad } from './fantasy.js'
export const community = Router()
const owner = (req) => ({ user: req.user._id })
const savedKinds = [
  'favourites',
  'watchlist',
  'reports',
  'comparisons',
  'bookmarks',
]
community.get('/users/me/preferences', requireUser, (req, res) =>
  send(res, req.user.preferences || {}),
)
community.put(
  '/users/me/preferences',
  requireUser,
  wrap(async (req, res) => {
    const v = validate(
      req.body,
      Joi.object({
        theme: Joi.string().valid('dark', 'light'),
        language: Joi.string().valid('en', 'hi', 'bn', 'ta'),
        matchUpdates: Joi.boolean(),
        boundaries: Joi.boolean(),
        wickets: Joi.boolean(),
        status: Joi.boolean(),
      }).min(1),
    )
    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        $set: Object.fromEntries(
          Object.entries(v).map(([k, x]) => ['preferences.' + k, x]),
        ),
      },
      { returnDocument: 'after' },
    )
    send(res, user.preferences)
  }),
)
community.get(
  '/users/me/:kind',
  requireUser,
  wrap(async (req, res) => {
    if (!savedKinds.includes(req.params.kind)) fail(404, 'Unknown collection')
    send(
      res,
      await Saved.find({ ...owner(req), kind: req.params.kind })
        .sort({ updatedAt: -1 })
        .limit(200)
        .lean(),
    )
  }),
)
community.put(
  '/users/me/:kind',
  requireUser,
  wrap(async (req, res) => {
    const kind = req.params.kind
    if (!savedKinds.includes(kind)) fail(404, 'Unknown collection')
    const v = validate(
      req.body,
      Joi.object({
        key: short.max(300).required(),
        label: short.required(),
        href: Joi.string()
          .max(1000)
          .pattern(/^\/(players|teams|matches|news|compare|analytics)(\/|\?|$)/)
          .required(),
      }),
    )
    if (
      v.href.includes('\\') ||
      Array.from(v.href).some((c) => c.charCodeAt(0) < 32)
    )
      fail(400, 'Invalid saved link')
    send(
      res,
      await Saved.findOneAndUpdate(
        { ...owner(req), kind, key: v.key },
        { $set: { label: v.label, data: { href: v.href } } },
        { upsert: true, returnDocument: 'after' },
      ),
    )
  }),
)
community.delete(
  '/users/me/:kind/:id',
  requireUser,
  wrap(async (req, res) => {
    if (!savedKinds.includes(req.params.kind)) fail(404, 'Unknown collection')
    await found(
      Saved.findOneAndDelete({
        ...owner(req),
        kind: req.params.kind,
        _id: req.params.id,
      }),
    )
    res.sendStatus(204)
  }),
)
community.get(
  '/notifications',
  requireUser,
  wrap(async (req, res) =>
    send(
      res,
      await Notice.find(owner(req)).sort({ createdAt: -1 }).limit(100).lean(),
    ),
  ),
)
community.patch(
  '/notifications/:id',
  requireUser,
  wrap(async (req, res) =>
    send(
      res,
      await found(
        Notice.findOneAndUpdate(
          { ...owner(req), _id: req.params.id },
          { $set: { read: true } },
          { returnDocument: 'after' },
        ),
      ),
    ),
  ),
)
community.get(
  '/fantasy/pool/:match',
  wrap(async (req, res) =>
    send(
      res,
      await found(
        Rules.findOne({ match: req.params.match }).lean(),
        'No eligible fantasy squad has been supplied for this match',
      ),
    ),
  ),
)
community.post(
  '/fantasy/optimize',
  wrap(async (req, res) => {
    const { match } = validate(
      req.body,
      Joi.object({ match: short.required() }),
    )
    send(
      res,
      optimize(
        await found(Rules.findOne({ match }).lean(), 'No eligible squad'),
      ),
    )
  }),
)
community.get(
  '/fantasy/teams',
  requireUser,
  wrap(async (req, res) =>
    send(
      res,
      await Saved.find({ ...owner(req), kind: 'fantasy' })
        .sort({ updatedAt: -1 })
        .lean(),
    ),
  ),
)
community.post(
  '/fantasy/teams',
  requireUser,
  wrap(async (req, res) => {
    const v = validate(
      req.body,
      Joi.object({
        match: short.required(),
        players: Joi.array().items(short.required()).length(11).required(),
        captain: short.required(),
        vice: short.required(),
      }),
    )
    const pool = await found(Rules.findOne({ match: v.match }).lean())
    validateSquad(pool, v.players, v.captain, v.vice)
    send(
      res,
      await Saved.findOneAndUpdate(
        { ...owner(req), kind: 'fantasy', key: v.match },
        { $set: { data: v, label: v.match } },
        { upsert: true, returnDocument: 'after' },
      ),
    )
  }),
)
community.get(
  '/quiz/leaderboard',
  wrap(async (_req, res) => {
    const scores = await Attempt.aggregate([
      { $match: { submitted: { $ne: null } } },
      {
        $group: {
          _id: '$user',
          correct: { $sum: '$score' },
          attempts: { $sum: 1 },
        },
      },
      { $sort: { correct: -1, attempts: 1 } },
      { $limit: 20 },
      {
        $lookup: {
          from: User.collection.name,
          localField: '_id',
          foreignField: '_id',
          as: 'person',
        },
      },
      { $unwind: '$person' },
      { $project: { _id: 0, name: '$person.name', correct: 1, attempts: 1 } },
    ])
    send(res, scores)
  }),
)
community.get(
  '/quiz/daily',
  wrap(async (_req, res) => {
    const questions = await Question.find()
      .sort({ key: 1 })
      .select('key level')
      .lean()
    const today = new Date().toISOString().slice(0, 10)
    send(
      res,
      questions.length
        ? {
            ...questions[
              Math.floor(Date.parse(today) / 86400000) % questions.length
            ],
            date: today,
          }
        : null,
    )
  }),
)
community.get(
  '/quiz',
  wrap(async (_req, res) =>
    send(res, await Question.find().select('key level').lean()),
  ),
)
community.post(
  '/quiz/attempts',
  requireUser,
  wrap(async (req, res) => {
    const { key } = validate(req.body, Joi.object({ key: short.required() }))
    const q = await found(Question.findOne({ key }))
    const attempt = await Attempt.create({
      ...owner(req),
      question: q._id,
      expires: new Date(Date.now() + 45000),
    })
    send(res, {
      id: attempt.id,
      prompt: q.prompt,
      options: q.options,
      expires: attempt.expires,
    })
  }),
)
community.post(
  '/quiz/attempts/:id',
  requireUser,
  wrap(async (req, res) => {
    const { answer } = validate(
      req.body,
      Joi.object({ answer: Joi.number().integer().min(-1).max(10).required() }),
    )
    const a = await found(
        Attempt.findOne({ ...owner(req), _id: req.params.id }),
      ),
      q = await found(Question.findById(a.question))
    const now = new Date(),
      score = Number(now <= a.expires && answer === q.answer)
    if (
      !(await Attempt.findOneAndUpdate(
        { _id: a._id, submitted: null },
        { $set: { submitted: now, score } },
      ))
    )
      fail(409, 'Attempt already scored')
    send(res, {
      score,
      answer: q.options[q.answer],
      explanation: q.explanation,
    })
  }),
)
community.get(
  '/quiz/attempts',
  requireUser,
  wrap(async (req, res) =>
    send(
      res,
      await Attempt.find({ ...owner(req), submitted: { $ne: null } })
        .sort({ submitted: -1 })
        .limit(100)
        .lean(),
    ),
  ),
)
community.use('/admin', requireUser, staff)
community.get(
  '/admin',
  wrap(async (_req, res) => {
    const [users, players, matches, jobs, audit, articles] = await Promise.all([
      User.countDocuments(),
      Player.countDocuments(),
      Match.countDocuments({ revision: { $exists: true } }),
      Log.find().sort({ createdAt: -1 }).limit(20).lean(),
      Audit.find()
        .sort({ createdAt: -1 })
        .limit(20)
        .select('action record createdAt')
        .lean(),
      Article.find().select('-edits').sort({ updatedAt: -1 }).limit(100).lean(),
    ])
    send(res, {
      users,
      players,
      matches,
      jobs,
      audit,
      articles,
      mode,
      liveConfigured: !!process.env.CRICKET_API_KEY,
    })
  }),
)
const articleSchema = Joi.object({
  title: short.min(3).required(),
  summary: Joi.string().trim().max(1800).required(),
  publisher: short.required(),
  category: short.required(),
  url: Joi.string()
    .uri({ scheme: ['https'] })
    .required(),
  date: Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .required(),
})
community.post(
  '/admin/news',
  wrap(async (req, res) => {
    const v = validate(req.body, articleSchema),
      key = 'desk-' + crypto.randomUUID()
    const article = await Article.create({
      ...v,
      key,
      source: 'Editorial',
      edits: [{ action: 'created', user: req.user.id, at: new Date() }],
    })
    await Audit.create({
      ...owner(req),
      action: 'Created article',
      record: key,
    })
    res.status(201)
    send(res, article)
  }),
)
community.put(
  '/admin/news/:key',
  wrap(async (req, res) => {
    const v = validate(req.body, articleSchema)
    const doc = await found(
      Article.findOneAndUpdate(
        { key: req.params.key, source: 'Editorial' },
        {
          $set: v,
          $push: {
            edits: { action: 'updated', user: req.user.id, at: new Date() },
          },
        },
        { returnDocument: 'after' },
      ),
      'Editable article not found',
    )
    await Audit.create({
      ...owner(req),
      action: 'Updated article',
      record: doc.key,
    })
    send(res, doc)
  }),
)
community.delete(
  '/admin/news/:key',
  wrap(async (req, res) => {
    if (req.user.role !== 'admin') fail(403, 'Administrator access required')
    await found(
      Article.findOneAndDelete({ key: req.params.key, source: 'Editorial' }),
      'Editable article not found',
    )
    await Audit.create({
      ...owner(req),
      action: 'Deleted article',
      record: req.params.key,
    })
    res.sendStatus(204)
  }),
)
community.post(
  '/admin/test-notification',
  wrap(async (req, res) => {
    const n = await Notice.create({
      ...owner(req),
      key: crypto.randomUUID(),
      message: 'Your CricIQ test notification arrived.',
      href: '/notifications',
    })
    req.app
      .get('io')
      ?.to('user:' + req.user.id)
      .emit('notification', n)
    send(res, n)
  }),
)
