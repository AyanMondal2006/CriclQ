import mongoose from 'mongoose'
import 'dotenv/config'
mongoose.set('bufferCommands', false)
mongoose.set('autoCreate', false)
mongoose.set('autoIndex', false)
const mode =
  process.env.DATA_MODE ||
  (process.env.NODE_ENV === 'production' ? 'production' : 'demo')
if (!['production', 'demo'].includes(mode))
  throw Error('DATA_MODE must be production or demo')
export { mode }
export const dbName = mode === 'demo' ? 'criciq_demo' : 'criciq'
export async function connect() {
  if (!process.env.MONGODB_URI && mode === 'production')
    throw Error('MONGODB_URI required')
  await mongoose.connect(
    process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017',
    { dbName, serverSelectionTimeoutMS: 4000 },
  )
  await Promise.all(
    Object.values(mongoose.models).map((model) => model.createIndexes()),
  )
}
export const connected = () => mongoose.connection.readyState === 1
const S = mongoose.Schema
function model(name, fields, indexes = []) {
  const schema = new S(fields, { timestamps: true, versionKey: false })
  for (const [keys, options] of indexes) schema.index(keys, options)
  return mongoose.model(name, schema)
}
const key = { type: String, required: true, unique: true }
export const Player = model(
  'Player',
  {
    key,
    name: String,
    teams: [String],
    formats: [String],
    role: String,
    nationality: String,
    gender: String,
    battingStyle: String,
    bowlingStyle: String,
    dob: Date,
    source: String,
  },
  [[{ name: 1 }, {}]],
)
export const PlayerPhoto = model(
  'PlayerPhoto',
  {
    player: { type: String, required: true },
    owner: { type: S.Types.ObjectId, ref: 'User', default: null },
    image: { type: Buffer, required: true, select: false },
  },
  [[{ player: 1, owner: 1 }, { unique: true }]],
)
export const Match = model(
  'Match',
  {
    key,
    title: String,
    teams: [String],
    format: String,
    competition: String,
    date: String,
    venue: String,
    state: String,
    result: String,
    toss: String,
    playerOfMatch: [String],
    ballsPerOver: Number,
    squads: S.Types.Mixed,
    scores: [S.Types.Mixed],
    source: String,
    revision: String,
    replayStep: Number,
    coverage: String,
    feedUpdatedAt: Date,
  },
  [
    [{ state: 1, date: -1 }, {}],
    [{ competition: 1, format: 1, date: 1 }, {}],
  ],
)
const versionIndex = [[{ match: 1, revision: 1, seq: 1 }, { unique: true }]]
export const Ball = model(
  'Delivery',
  {
    match: { type: S.Types.ObjectId, ref: 'Match' },
    revision: String,
    seq: Number,
    innings: Number,
    over: Number,
    team: String,
    batter: String,
    bowler: String,
    nonStriker: String,
    bat: Number,
    total: Number,
    extras: S.Types.Mixed,
    wickets: [S.Types.Mixed],
    nonBoundary: Boolean,
    superOver: Boolean,
  },
  versionIndex,
)
export const Line = model(
  'PlayerMatchStats',
  {
    match: { type: S.Types.ObjectId, ref: 'Match' },
    revision: String,
    player: String,
    innings: Number,
    team: String,
    opposition: String,
    date: String,
    format: String,
    competition: String,
    venue: String,
    stat: S.Types.Mixed,
  },
  [
    [{ player: 1, format: 1, date: 1 }, {}],
    [{ match: 1, revision: 1, player: 1, innings: 1 }, { unique: true }],
  ],
)
export const User = model('User', {
  email: { type: String, unique: true },
  name: String,
  password: String,
  googleId: { type: String, unique: true, sparse: true },
  avatarUrl: String,
  role: { type: String, enum: ['user', 'editor', 'admin'], default: 'user' },
  preferences: { type: S.Types.Mixed, default: {} },
  resetHash: String,
  resetUntil: Date,
})
export const GoogleChallenge = model(
  'GoogleChallenge',
  {
    nonce: { type: String, unique: true },
    browser: String,
    expires: Date,
  },
  [[{ expires: 1 }, { expireAfterSeconds: 0 }]],
)
export const Session = model(
  'RefreshToken',
  {
    token: { type: String, unique: true },
    user: { type: S.Types.ObjectId, ref: 'User' },
    expires: Date,
  },
  [[{ expires: 1 }, { expireAfterSeconds: 0 }]],
)
export const Saved = model(
  'SavedItem',
  {
    user: { type: S.Types.ObjectId, ref: 'User' },
    kind: String,
    key: String,
    label: String,
    data: S.Types.Mixed,
  },
  [[{ user: 1, kind: 1, key: 1 }, { unique: true }]],
)
export const Article = model('NewsArticle', {
  key,
  title: String,
  summary: String,
  category: String,
  publisher: String,
  url: String,
  date: String,
  source: String,
  edits: [S.Types.Mixed],
})
export const Question = model('Quiz', {
  key,
  prompt: String,
  options: [String],
  answer: Number,
  explanation: String,
  level: String,
})
export const Attempt = model('QuizAttempt', {
  user: S.Types.ObjectId,
  question: S.Types.ObjectId,
  expires: Date,
  submitted: Date,
  score: Number,
})
export const Notice = model(
  'Notification',
  {
    user: S.Types.ObjectId,
    key: String,
    message: String,
    read: { type: Boolean, default: false },
    href: String,
  },
  [[{ user: 1, key: 1 }, { unique: true }]],
)
export const Log = model('IngestionLog', {
  job: String,
  status: String,
  detail: String,
  quota: S.Types.Mixed,
})
export const Lease = model('JobLease', { key, until: Date, owner: String })
export const Audit = model('AuditLog', {
  user: S.Types.ObjectId,
  action: String,
  record: String,
})
export const Standing = model(
  'Standing',
  {
    competition: String,
    team: String,
    points: Number,
    played: Number,
    nrr: Number,
    source: String,
  },
  [[{ competition: 1, team: 1 }, { unique: true }]],
)
export const Rules = model('FantasyPool', {
  match: { type: String, unique: true },
  budget: Number,
  teamMax: Number,
  minimum: S.Types.Mixed,
  players: [S.Types.Mixed],
  source: String,
})

export const TeamInfo = model('Team', {
  name: { type: String, unique: true },
  captain: String,
  coach: String,
  url: String,
})
export const CompetitionInfo = model('Competition', {
  name: { type: String, unique: true },
  season: String,
  rules: String,
  url: String,
})
export const Rankings = model(
  'RankingSnapshot',
  {
    format: String,
    category: String,
    gender: String,
    date: String,
    publisher: String,
    url: String,
    rows: [S.Types.Mixed],
  },
  [[{ format: 1, category: 1, gender: 1, date: 1 }, { unique: true }]],
)
