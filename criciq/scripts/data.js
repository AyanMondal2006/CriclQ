import fs from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import mongoose from 'mongoose'
import { connect, mode, Log, User } from '../server/db.js'
import { normalize, publish, syncProvider } from '../server/ingest.js'
import { seedDemo, seedQuestions } from '../server/demo.js'
const [command, arg] = process.argv.slice(2)
if (mode === 'demo' && !process.env.MONGODB_URI)
  process.env.MONGODB_URI = 'mongodb://127.0.0.1:4317'
try {
  await connect()
  if (command === 'demo') await seedDemo()
  else if (command === 'migrate') await seedQuestions()
  else if (command === 'admin') {
    if (!arg) throw Error('Specify an existing account email')
    const result = await User.updateOne(
      { email: arg.toLowerCase() },
      { $set: { role: 'admin' } },
    )
    if (!result.matchedCount) throw Error('Register this account first')
  } else if (command === 'sync') console.log(await syncProvider())
  else if (command === 'import') {
    if (mode !== 'production')
      throw Error('Use DATA_MODE=production to import verified history')
    if (!arg) throw Error('Specify a Cricsheet JSON file or directory')
    const stat = await fs.stat(arg)
    const files = stat.isDirectory()
      ? (await fs.readdir(arg))
          .filter((n) => /^\d+\.json$/.test(n))
          .map((n) => path.join(arg, n))
      : [arg]
    if (!files.length) throw Error('No match files found')
    for (const file of files) {
      const ext = path.extname(file),
        id = path.basename(file, ext)
      try {
        await publish(
          normalize(
            JSON.parse(
              ext === '.csv'
                ? execFileSync(
                    process.env.PYTHON || 'python',
                    ['scripts/csv-history.py', 'read', file],
                    {
                      encoding: 'utf8',
                      maxBuffer: 32000000,
                      windowsHide: true,
                    },
                  )
                : await fs.readFile(file, 'utf8'),
            ),
            id,
          ),
        )
        await Log.create({ job: 'cricsheet', status: 'ok', detail: id })
      } catch (e) {
        await Log.create({
          job: 'cricsheet',
          status: 'failed',
          detail: id + ': ' + e.message.slice(0, 180),
        })
        throw e
      }
    }
    console.log('Imported ' + files.length + ' match files')
  } else throw Error('Unknown command')
  console.log('Completed ' + command + ' in ' + mode + ' mode')
} catch (e) {
  console.error(e.message)
  process.exitCode = 1
} finally {
  await mongoose.disconnect()
}
