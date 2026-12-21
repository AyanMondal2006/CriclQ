import fs from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import crypto from 'node:crypto'
import { MongoMemoryServer } from 'mongodb-memory-server-core'
export async function localMongo(directory, port) {
  const dbPath = path.resolve(directory)
  await fs.mkdir(dbPath, { recursive: true })
  const binary = { version: process.env.MONGOMS_VERSION || '8.0.16' }
  const platform = process.platform === 'win32' ? 'win32' : process.platform
  const cached = path.join(
    os.homedir(),
    '.cache',
    'mongodb-binaries',
    'mongod-' +
      process.arch +
      '-' +
      platform +
      '-' +
      binary.version +
      (platform === 'win32' ? '.exe' : ''),
  )
  if (process.env.MONGOMS_SYSTEM_BINARY)
    binary.systemBinary = process.env.MONGOMS_SYSTEM_BINARY
  else if (await fs.stat(cached).catch(() => null)) binary.systemBinary = cached
  return MongoMemoryServer.create({
    binary,
    instance: { dbPath, ip: '127.0.0.1', port, storageEngine: 'wiredTiger' },
    auth: { enable: false },
  })
}
export async function demoSecret() {
  await fs.mkdir('.local', { recursive: true })
  try {
    await fs.writeFile(
      '.local/session-key',
      crypto.randomBytes(48).toString('hex'),
      { flag: 'wx', mode: 0o600 },
    )
  } catch (e) {
    if (e.code !== 'EEXIST') throw e
  }
  return fs.readFile('.local/session-key', 'utf8')
}
