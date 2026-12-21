import { Router } from 'express'
import crypto from 'node:crypto'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import Joi from 'joi'
import nodemailer from 'nodemailer'
import rateLimit from 'express-rate-limit'
import { Session, User } from './db.js'
import { wrap, validate, fail, send, short } from './http.js'
import { googleAccount, googleOptions, verifyGoogleRequest } from './google.js'
const hash = (x) => crypto.createHash('sha256').update(x).digest('hex')
const random = () => crypto.randomBytes(32).toString('hex')
const email = Joi.string()
  .email({ tlds: { allow: false } })
  .max(254)
  .required()
const password = Joi.string().min(10).max(72).required()
const publicUser = (u) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  avatarUrl: u.avatarUrl || null,
  googleConnected: Boolean(u.googleId),
  role: u.role,
  preferences: u.preferences || {},
})
const options = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  path: '/',
}
const cookie = (req, name) =>
  req.headers.cookie
    ?.split(';')
    .map((v) => v.trim())
    .find((v) => v.startsWith(name + '='))
    ?.slice(name.length + 1)
function secret() {
  const v = process.env.JWT_ACCESS_SECRET
  if (!v || v.length < 32)
    fail(503, 'Configure a signing secret of at least 32 characters')
  return v
}
function setSession(res, user, session, token) {
  res.cookie('ci_session', token, { ...options, maxAge: 30 * 86400000 })
  res.cookie(
    'ci_access',
    jwt.sign({ sub: user.id, sid: session.id }, secret(), {
      expiresIn: '15m',
      algorithm: 'HS256',
      issuer: 'criciq',
    }),
    { ...options, maxAge: 900000 },
  )
  return send(res, publicUser(user))
}
async function issue(res, user) {
  secret()
  const token = random()
  const session = await Session.create({
    token: hash(token),
    user: user._id,
    expires: new Date(Date.now() + 30 * 86400000),
  })
  return setSession(res, user, session, token)
}
export async function identity(req) {
  const token = cookie(req, 'ci_access')
  if (!token) fail(401, 'Sign in to continue')
  let claims
  const key = secret()
  try {
    claims = jwt.verify(token, key, { algorithms: ['HS256'], issuer: 'criciq' })
  } catch {
    fail(401, 'Session expired')
  }
  if (
    !(await Session.exists({
      _id: claims.sid,
      user: claims.sub,
      expires: { $gt: new Date() },
    }))
  )
    fail(401, 'Session expired')
  const user = await User.findById(claims.sub)
  if (!user) fail(401, 'Session expired')
  req.sessionId = claims.sid
  return user
}
export const requireUser = wrap(async (req, _res, next) => {
  req.user ||= await identity(req)
  next()
})
export const staff = (req, _res, next) =>
  ['admin', 'editor'].includes(req.user.role)
    ? next()
    : next(Object.assign(Error('Editorial access required'), { status: 403 }))
export const auth = Router()
const limiter = rateLimit({
  windowMs: 600000,
  limit: 45,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many attempts. Try again later.' },
})
auth.get(
  '/google/config',
  limiter,
  wrap(async (req, res) => send(res, await googleOptions(req, res))),
)
const credentialBody = Joi.object({
  credential: Joi.string().max(16000).required(),
}).required()
auth.post(
  '/google',
  limiter,
  wrap(async (req, res) => {
    validate(req.body, credentialBody)
    const user = await googleAccount(await verifyGoogleRequest(req))
    await issue(res, user)
  }),
)
auth.post(
  '/google/link',
  requireUser,
  limiter,
  wrap(async (req, res) => {
    validate(req.body, credentialBody)
    send(
      res,
      publicUser(await googleAccount(await verifyGoogleRequest(req), req.user)),
    )
  }),
)
auth.post(
  '/register',
  limiter,
  wrap(async (req, res) => {
    const v = validate(
      req.body,
      Joi.object({
        name: short.min(2).max(60).required(),
        email,
        password,
      }).required(),
    )
    secret()
    if (Buffer.byteLength(v.password) > 72)
      fail(400, 'Password exceeds 72 bytes')
    const user = await User.create({
      name: v.name,
      email: v.email.toLowerCase(),
      password: await bcrypt.hash(v.password, 12),
      role: 'user',
    })
    res.status(201)
    await issue(res, user)
  }),
)
auth.post(
  '/login',
  limiter,
  wrap(async (req, res) => {
    const v = validate(
      req.body,
      Joi.object({ email, password: Joi.string().required().max(256) }),
    )
    const user = await User.findOne({ email: v.email.toLowerCase() })
    if (!user?.password || !(await bcrypt.compare(v.password, user.password)))
      fail(401, 'Invalid email or password')
    await issue(res, user)
  }),
)
auth.post(
  '/refresh',
  limiter,
  wrap(async (req, res) => {
    const token = cookie(req, 'ci_session')
    const fresh = random()
    const session =
      token &&
      (await Session.findOneAndUpdate(
        {
          token: hash(token),
          expires: { $gt: new Date() },
        },
        {
          $set: {
            token: hash(fresh),
            expires: new Date(Date.now() + 30 * 86400000),
          },
        },
        { returnDocument: 'after' },
      ))
    if (!session) fail(401, 'Sign in to continue')
    const user = await User.findById(session.user)
    if (!user) fail(401, 'Sign in to continue')
    setSession(res, user, session, fresh)
  }),
)
auth.post(
  '/logout',
  wrap(async (req, res) => {
    const token = cookie(req, 'ci_session')
    const session =
      token && (await Session.findOneAndDelete({ token: hash(token) }))
    if (session)
      req.app
        .get('io')
        ?.in('session:' + session.id)
        .disconnectSockets(true)
    res
      .clearCookie('ci_session', options)
      .clearCookie('ci_access', options)
      .sendStatus(204)
  }),
)
auth.get(
  '/profile',
  (req, res, next) => {
    if (!cookie(req, 'ci_access') && !cookie(req, 'ci_session'))
      return res
        .status(401)
        .json({ error: 'Sign in to continue', refreshable: false })
    next()
  },
  requireUser,
  (req, res) => send(res, publicUser(req.user)),
)
auth.post(
  '/forgot-password',
  limiter,
  wrap(async (req, res) => {
    const { email: address } = validate(req.body, Joi.object({ email }))
    if (
      !process.env.SMTP_URL ||
      !process.env.MAIL_FROM ||
      !process.env.FRONTEND_URL
    )
      fail(503, 'Password reset email is not configured')
    const token = random(),
      user = await User.findOneAndUpdate(
        { email: address.toLowerCase() },
        {
          $set: {
            resetHash: hash(token),
            resetUntil: new Date(Date.now() + 900000),
          },
        },
      )
    if (user) {
      const url = new URL('/account', process.env.FRONTEND_URL)
      url.hash = 'reset=' + token
      await nodemailer.createTransport(process.env.SMTP_URL).sendMail({
        from: process.env.MAIL_FROM,
        to: user.email,
        subject: 'Reset your CricIQ password',
        text: 'Reset your password within 15 minutes: ' + url,
      })
    }
    send(res, { message: 'If an account exists, a reset email will arrive.' })
  }),
)
auth.post(
  '/reset-password',
  limiter,
  wrap(async (req, res) => {
    const v = validate(
      req.body,
      Joi.object({ token: Joi.string().hex().length(64).required(), password }),
    )
    if (Buffer.byteLength(v.password) > 72)
      fail(400, 'Password exceeds 72 bytes')
    const user = await User.findOneAndUpdate(
      { resetHash: hash(v.token), resetUntil: { $gt: new Date() } },
      {
        $set: { password: await bcrypt.hash(v.password, 12) },
        $unset: { resetHash: '', resetUntil: '' },
      },
    )
    if (!user) fail(400, 'Reset link has expired')
    await Session.deleteMany({ user: user._id })
    req.app
      .get('io')
      ?.in('user:' + user.id)
      .disconnectSockets(true)
    send(res, { message: 'Password updated. Sign in again.' })
  }),
)
