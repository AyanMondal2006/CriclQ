import assert from 'node:assert/strict'
import { generateKeyPairSync } from 'node:crypto'
import { once } from 'node:events'
import test from 'node:test'
import express from 'express'
import { OAuth2Client } from 'google-auth-library'
import jwt from 'jsonwebtoken'
import { client, fixture } from './harness.js'

test('Google account registration, photo updates and explicit password-account linking', async (t) => {
  const f = await fixture({ seed: false })
  t.after(() => f.close())
  const app = express()
  app.use(express.json())
  app.use('/api/v1/auth', (await import('../server/auth.js')).auth)
  app.use((err, _req, res, _next) =>
    res.status(err.status || 500).json({ error: err.message }),
  )
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => new Promise((resolve) => server.close(resolve)))
  const origin = 'http://127.0.0.1:' + server.address().port
  const fan = client(origin)
  delete process.env.GOOGLE_CLIENT_ID
  assert.equal((await fan('/auth/google/config')).data.clientId, null)

  const audience = 'criciq-test.apps.googleusercontent.com'
  process.env.GOOGLE_CLIENT_ID = audience
  const { publicKey, privateKey } = generateKeyPairSync('rsa', {
    modulusLength: 2048,
  })
  // Use a local signing key instead of fetching Google's public certificates in CI.
  t.mock.method(
    OAuth2Client.prototype,
    'getFederatedSignonCertsAsync',
    async () => ({
      certs: { local: publicKey.export({ type: 'spki', format: 'pem' }) },
    }),
  )
  const photo = 'https://lh3.googleusercontent.com/example'
  const identity = {
    sub: 'google-fan',
    email: 'fan@example.org',
    email_verified: true,
    name: 'Example Fan',
    picture: photo,
  }
  async function credential(request, overrides = {}, tokenAudience = audience) {
    const { data } = await request('/auth/google/config')
    assert.equal(data.clientId, audience)
    return {
      credential: jwt.sign(
        { ...identity, ...overrides, nonce: data.nonce },
        privateKey,
        {
          keyid: 'local',
          algorithm: 'RS256',
          issuer: 'https://accounts.google.com',
          audience: tokenAudience,
          expiresIn: '5m',
        },
      ),
    }
  }

  const first = await credential(fan)
  assert.equal(
    (await client(origin)('/auth/google', 'POST', first)).status,
    401,
  )
  const registered = await fan('/auth/google', 'POST', first)
  assert.equal(registered.status, 200)
  assert.equal(registered.data.role, 'user')
  assert.equal(registered.data.avatarUrl, photo)
  assert.equal(registered.data.googleConnected, true)
  assert.equal((await fan('/auth/profile')).data.id, registered.data.id)
  assert.equal((await fan('/auth/google', 'POST', first)).status, 401)
  assert.equal(
    (
      await fan(
        '/auth/google',
        'POST',
        await credential(fan, {}, 'another-app'),
      )
    ).status,
    401,
  )
  assert.equal(
    (
      await fan(
        '/auth/google',
        'POST',
        await credential(fan, { email_verified: false }),
      )
    ).status,
    401,
  )
  const returned = await fan(
    '/auth/google',
    'POST',
    await credential(fan, { picture: undefined }),
  )
  assert.equal(returned.data.id, registered.data.id)
  assert.equal(returned.data.avatarUrl, null)

  const member = client(origin)
  const email = 'member@example.org'
  const passwordAccount = await member('/auth/register', 'POST', {
    email,
    name: 'Existing Member',
    password: 'test-member-password',
  })
  assert.equal(passwordAccount.status, 201)
  const googleMember = { email, sub: 'google-member' }
  const guest = client(origin)
  assert.equal(
    (await guest('/auth/google', 'POST', await credential(guest, googleMember)))
      .status,
    409,
  )
  assert.equal(
    (await member('/auth/google/link', 'POST', await credential(member)))
      .status,
    400,
  )
  const linked = await member(
    '/auth/google/link',
    'POST',
    await credential(member, googleMember),
  )
  assert.equal(linked.data.id, passwordAccount.data.id)
  assert.equal(linked.data.avatarUrl, photo)
  const signedIn = await guest(
    '/auth/google',
    'POST',
    await credential(guest, googleMember),
  )
  assert.equal(signedIn.data.id, passwordAccount.data.id)
  assert.equal(signedIn.data.name, 'Existing Member')
})
