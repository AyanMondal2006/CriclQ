import fs from 'node:fs/promises'
import { catalog } from '../server/catalog.js'
import { community } from '../server/community.js'
import { auth } from '../server/auth.js'
import { editorial } from '../server/editorial.js'
const paths = {}
function add(url, method) {
  const endpoint = url.replace(/:([\w]+)/g, '{$1}')
  const params = [...endpoint.matchAll(/\{(\w+)\}/g)].map((m) => ({
    name: m[1],
    in: 'path',
    required: true,
    schema: { type: 'string' },
  }))
  const write = !['get', 'head'].includes(method),
    privatePath =
      url.startsWith('/api/v1/') &&
      (!url.startsWith('/api/v1/auth/') ||
        ['/api/v1/auth/profile', '/api/v1/auth/google/link'].includes(url))
  if (write)
    params.push({
      name: 'X-CricIQ-Request',
      in: 'header',
      required: true,
      schema: { type: 'string', enum: ['1'] },
    })
  if (
    method === 'get' &&
    [
      '/api/v1/players',
      '/api/v1/matches',
      '/api/v1/news',
      '/api/v1/rankings',
    ].includes(url)
  )
    for (const [name, type] of [
      ['page', 'integer'],
      ['limit', 'integer'],
      ['q', 'string'],
      ['format', 'string'],
    ])
      params.push({ in: 'query', name, schema: { type } })
  const fields = {
    'auth/register': ['name', 'email', 'password'],
    'auth/google': ['credential'],
    'auth/google/link': ['credential'],
    'auth/login': ['email', 'password'],
    'auth/forgot-password': ['email'],
    'auth/reset-password': ['token', 'password'],
    'fantasy/optimize': ['match'],
    'fantasy/teams': ['match', 'players', 'captain', 'vice'],
    'ai/predict/match': [
      'format',
      'target',
      'runsNeeded',
      'ballsRemaining',
      'wicketsRemaining',
    ],
    'ai/predict/player': ['player', 'format'],
    'ai/ask': ['metric', 'format'],
    'quiz/attempts': ['key'],
    'quiz/attempts/{id}': ['answer'],
    'admin/news': ['title', 'summary', 'publisher', 'url', 'date', 'category'],
  }[endpoint.replace('/api/v1/', '')]
  const properties = Object.fromEntries(
    (fields || []).map((k) => [
      k,
      k === 'players'
        ? { type: 'array', items: { type: 'string' } }
        : {
            type: [
              'answer',
              'target',
              'runsNeeded',
              'ballsRemaining',
              'wicketsRemaining',
            ].includes(k)
              ? 'integer'
              : 'string',
          },
    ]),
  )
  const status =
    method === 'delete'
      ? '204'
      : method === 'post' &&
          [
            '/api/v1/auth/register',
            '/api/v1/admin/news',
            '/api/v1/admin/records/{kind}',
          ].includes(endpoint)
        ? '201'
        : '200'
  const op = {
    summary: method.toUpperCase() + ' ' + endpoint,
    tags: [endpoint.split('/')[3] || 'Operations'],
    parameters: params,
    security: privatePath ? [{ session: [] }] : [],
    responses: {
      [status]: { description: 'Success' },
      400: { description: 'Invalid input' },
      401: { description: 'Sign in required' },
      403: { description: 'Insufficient permissions' },
      404: { description: 'Record unavailable' },
      503: { description: 'Database or integration unavailable' },
    },
  }
  if (write && !['delete'].includes(method))
    op.requestBody = {
      content: {
        'application/json': { schema: { type: 'object', properties } },
      },
    }
  ;(paths[endpoint] ||= {})[method] = op
}
for (const [prefix, router] of [
  ['/api/v1', catalog],
  ['/api/v1', community],
  ['/api/v1/admin', editorial],
  ['/api/v1/auth', auth],
]) {
  for (const layer of router.stack) {
    if (!layer.route) continue
    for (const suffix of [].concat(layer.route.path))
      for (const method of Object.keys(layer.route.methods))
        add(prefix + suffix, method)
  }
}
for (const url of ['/health', '/ready', '/api/v1/status']) add(url, 'get')
const spec = {
  openapi: '3.0.3',
  info: {
    title: 'CricIQ REST API',
    version: '1.0.0',
    description:
      'Same-origin JSON API. Read responses use data and meta. Mutating requests require X-CricIQ-Request: 1. Authenticated endpoints use HttpOnly cookies.',
  },
  paths,
  components: {
    securitySchemes: {
      session: { type: 'apiKey', in: 'cookie', name: 'ci_access' },
    },
  },
}
await fs.writeFile('docs/openapi.json', JSON.stringify(spec, null, 2) + '\n')
console.log(Object.keys(paths).length + ' API paths documented')
