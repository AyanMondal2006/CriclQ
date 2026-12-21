import { createHash, randomUUID } from 'node:crypto'
import { Article, Lease, Log, mode } from './db.js'
export function guardianArticle(row) {
  const url = new URL(row.webUrl)
  if (
    url.protocol !== 'https:' ||
    !['theguardian.com', 'www.theguardian.com'].includes(url.hostname) ||
    typeof row.webTitle !== 'string' ||
    !row.id ||
    !Number.isFinite(Date.parse(row.webPublicationDate))
  )
    throw Error('Invalid Guardian article metadata')
  return {
    key:
      'guardian-' +
      createHash('sha256').update(row.id).digest('hex').slice(0, 32),
    url: url.href,
    title: row.webTitle,
    summary: '',
    category: 'Cricket news',
    date: new Date(row.webPublicationDate).toISOString(),
    publisher: 'The Guardian',
    source: 'Guardian Open Platform',
  }
}
export async function syncNews() {
  if (mode !== 'production' || !process.env.NEWS_API_KEY) return
  const key = 'guardian-news'
  try {
    await Lease.findOneAndUpdate(
      { key, until: { $lte: new Date() } },
      { $set: { until: new Date(Date.now() + 3600000), owner: randomUUID() } },
      { upsert: true },
    )
  } catch (e) {
    if (e.code === 11000) return
    throw e
  }
  try {
    const url = new URL('https://content.guardianapis.com/search')
    url.search = new URLSearchParams({
      tag: 'sport/cricket',
      'order-by': 'newest',
      'page-size': '25',
      'api-key': process.env.NEWS_API_KEY,
    })
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) })
    if (!res.ok) throw Error('Guardian HTTP ' + res.status)
    const { response } = await res.json()
    if (response?.status !== 'ok' || !Array.isArray(response.results))
      throw Error('Guardian rejected request')
    const articles = response.results.map(guardianArticle)
    if (articles.length)
      await Article.bulkWrite(
        articles.map((a) => ({
          updateOne: {
            filter: { key: a.key },
            update: { $set: a },
            upsert: true,
          },
        })),
      )
    await Log.create({
      job: key,
      status: 'ok',
      detail: articles.length + ' article links',
    })
  } catch (e) {
    await Log.create({
      job: key,
      status: 'failed',
      detail: e.message.slice(0, 100),
    })
    throw e
  }
}
