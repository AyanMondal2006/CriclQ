import 'dotenv/config'
import { spawn } from 'node:child_process'
import fs from 'node:fs/promises'
import { localMongo, demoSecret } from './local.js'
import { createServer } from 'vite'
const historical = process.argv.includes('--history')
if (historical && process.env.NODE_ENV === 'production')
  throw Error('Local history preview requires a development environment')
if (historical) process.env.DATA_MODE = 'production'
process.env.DATA_MODE ||=
  process.env.NODE_ENV === 'production' ? 'production' : 'demo'
let mongo,
  vite,
  child,
  stopping = false
async function stop(code = 0) {
  if (stopping) return
  stopping = true
  child?.kill()
  await vite?.close()
  await mongo?.stop({ doCleanup: false })
  process.exit(code)
}
process.on('SIGINT', () => stop())
process.on('SIGTERM', () => stop())
try {
  if (process.env.DATA_MODE === 'demo' || historical) {
    if (historical || !process.env.MONGODB_URI) {
      mongo = await localMongo(
        historical ? '.local/history-mongo' : '.local/mongo',
        historical ? 4318 : 4317,
      )
      process.env.MONGODB_URI = mongo.getUri()
    }
    process.env.JWT_ACCESS_SECRET ||= await demoSecret()
    const { connect } = await import('../server/db.js')
    await connect()
    const { seedDemo } = await import('../server/demo.js')
    if (historical) {
      const { normalize, publish } = await import('../server/ingest.js')
      for (const file of (await fs.readdir('data/historical')).filter((n) =>
        /^\d+\.json$/.test(n),
      ))
        await publish(
          normalize(
            JSON.parse(await fs.readFile('data/historical/' + file, 'utf8')),
            file.slice(0, -5),
          ),
        )
      const { seedQuestions } = await import('../server/demo.js')
      await seedQuestions()
    } else await seedDemo()
    const { default: mongoose } = await import('mongoose')
    await mongoose.disconnect()
  }
  child = spawn(process.execPath, ['server/start.js'], {
    stdio: 'inherit',
    windowsHide: true,
  })
  child.on('exit', (code) => stop(code || 0))
  vite = await createServer()
  await vite.listen()
  vite.printUrls()
} catch (e) {
  console.error(e.message)
  await stop(1)
}
