import fs from 'node:fs/promises'
import mongoose from 'mongoose'
import Joi from 'joi'
import { connect, User, mode } from '../server/db.js'
// mongoexport --jsonArray input. The user must verify that the source collection contains real accounts.
const file = process.argv[2],
  commit = process.argv.includes('--apply')
if (!file || mode !== 'production')
  throw Error('Set DATA_MODE=production and specify a legacy user JSON export')
const rows = JSON.parse(await fs.readFile(file, 'utf8'))
if (!Array.isArray(rows)) throw Error('Expected a JSON array from mongoexport')
let imported = 0,
  skipped = 0
try {
  if (commit) await connect()
  for (const row of rows) {
    const email =
      typeof row.email === 'string' ? row.email.trim().toLowerCase() : ''
    if (
      Joi.string()
        .email({ tlds: { allow: false } })
        .required()
        .validate(email).error ||
      typeof row.password !== 'string' ||
      !/^\$2[aby]\$\d\d\$[./A-Za-z0-9]{53}$/.test(row.password)
    ) {
      skipped++
      continue
    }
    if (commit) {
      const r = await User.updateOne(
        { email },
        {
          $setOnInsert: {
            email,
            name: String(row.username || row.name || email.split('@')[0]).slice(
              0,
              60,
            ),
            password: row.password,
            role: 'user',
          },
        },
        { upsert: true },
      )
      imported += r.upsertedCount
      if (!r.upsertedCount) skipped++
    } else imported++
  }
  console.log(
    JSON.stringify({
      mode: commit ? 'applied' : 'preview',
      eligibleOrImported: imported,
      skipped,
    }),
  )
} finally {
  await mongoose.disconnect()
}
