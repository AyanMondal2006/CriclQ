import crypto from 'node:crypto'
import { OAuth2Client } from 'google-auth-library'
import { GoogleChallenge, User } from './db.js'
import { fail } from './http.js'

const verifier = new OAuth2Client()
const digest = (value) =>
  crypto.createHash('sha256').update(value).digest('hex')
const browserCookie = 'ci_google_browser'
function browserToken(req) {
  return req.headers.cookie
    ?.split(';')
    .map((v) => v.trim())
    .find((v) => v.startsWith(browserCookie + '='))
    ?.slice(browserCookie.length + 1)
}
export function googleClientId() {
  return process.env.GOOGLE_CLIENT_ID?.trim() || null
}

export async function googleOptions(req, res) {
  const clientId = googleClientId()
  if (!clientId) return { clientId: null }
  const existing = browserToken(req)
  const browser = /^[a-f0-9]{64}$/.test(existing || '')
    ? existing
    : crypto.randomBytes(32).toString('hex')
  const nonce = crypto.randomBytes(32).toString('hex')
  await GoogleChallenge.create({
    nonce: digest(nonce),
    browser: digest(browser),
    expires: new Date(Date.now() + 600000),
  })
  res.cookie(browserCookie, browser, {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 1800000,
    path: '/api/v1/auth',
  })
  return { clientId, nonce }
}

export async function verifyGoogleRequest(req) {
  const audience = googleClientId()
  if (!audience) fail(503, 'Google sign-in is unavailable')
  let claims
  try {
    const ticket = await verifier.verifyIdToken({
      idToken: req.body.credential,
      audience,
    })
    claims = ticket.getPayload()
  } catch {
    fail(401, 'Google could not verify this sign-in. Please try again.')
  }
  const browser = browserToken(req)
  if (
    !browser ||
    typeof claims?.nonce !== 'string' ||
    !(await GoogleChallenge.findOneAndDelete({
      nonce: digest(claims.nonce),
      browser: digest(browser),
      expires: { $gt: new Date() },
    }))
  )
    fail(401, 'This Google sign-in expired. Please try again.')
  return claims
}

export function googlePicture(value) {
  try {
    const url = new URL(value)
    if (
      url.protocol === 'https:' &&
      !url.username &&
      !url.password &&
      !url.port &&
      /^(?:[a-z0-9-]+\.)+googleusercontent\.com$/i.test(url.hostname)
    )
      return url.href
  } catch {
    /* A profile may have no photo. */
  }
  return null
}

export async function googleAccount(claims, currentUser = null) {
  if (
    !claims?.sub ||
    typeof claims.email !== 'string' ||
    claims.email_verified !== true
  )
    fail(401, 'Choose a Google account with a verified email.')
  const email = claims.email.trim().toLowerCase(),
    googleId = claims.sub,
    avatarUrl = googlePicture(claims.picture)
  if (currentUser) {
    if (currentUser.email !== email)
      fail(400, 'Choose the Google account that matches your CricIQ email.')
    const linked = await User.findOneAndUpdate(
      {
        _id: currentUser._id,
        $or: [{ googleId: { $exists: false } }, { googleId }],
      },
      { $set: { googleId, avatarUrl } },
      { returnDocument: 'after' },
    )
    if (!linked)
      fail(409, 'This profile is already connected to another Google identity.')
    return linked
  }
  const existing = await User.findOneAndUpdate(
    { googleId },
    { $set: { avatarUrl } },
    { returnDocument: 'after' },
  )
  if (existing) return existing
  if (await User.exists({ email }))
    fail(
      409,
      'Sign in with your CricIQ password, then connect Google from your profile.',
    )
  try {
    return await User.create({
      email,
      name: (claims.name?.trim() || email.split('@')[0]).slice(0, 60),
      googleId,
      avatarUrl,
      role: 'user',
    })
  } catch (e) {
    if (e.code !== 11000) throw e
    const user = await User.findOne({ googleId })
    if (user) return user
    fail(
      409,
      'Sign in with your CricIQ password to connect this Google account.',
    )
  }
}
