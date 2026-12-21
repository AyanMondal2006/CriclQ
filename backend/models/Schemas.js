import mongoose from 'mongoose';

// --- Player Schema ---
const PlayerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  country: { type: String, required: true },
  dob: { type: String },
  role: { type: String, enum: ['Batsman', 'Bowler', 'All-rounder', 'Wicketkeeper'], required: true },
  battingHand: { type: String },
  bowlingStyle: { type: String },
  birthPlace: { type: String },
  avatarColor: { type: String, default: 'from-slate-700 to-black' },
  formats: [{ type: String }],
  stats: {
    Test: {
      matches: Number, runs: Number, avg: Number, sr: Number, hs: String,
      centuries: Number, fifties: Number, wickets: Number, economy: Number
    },
    ODI: {
      matches: Number, runs: Number, avg: Number, sr: Number, hs: String,
      centuries: Number, fifties: Number, wickets: Number, economy: Number
    },
    T20: {
      matches: Number, runs: Number, avg: Number, sr: Number, hs: String,
      centuries: Number, fifties: Number, wickets: Number, economy: Number
    }
  },
  careerTimeline: [{
    year: String,
    event: String,
    description: String
  }],
  performanceData: [{
    format: String,
    average: Number,
    strikeRate: Number,
    centuries: Number,
    wickets: Number,
    economy: Number
  }],
  recentScores: [{
    match: String,
    runs: Number,
    balls: Number,
    wickets: Number,
    runsConceded: Number
  }]
}, { timestamps: true });

// --- Match Schema ---
const MatchSchema = new mongoose.Schema({
  teams: {
    home: String,
    away: String,
    homeCode: String,
    awayCode: String,
    homeColors: String,
    awayColors: String
  },
  status: { type: String },
  toss: { type: String },
  overs: { type: Number, default: 0 },
  target: { type: Number },
  innings: { type: Number, default: 1 },
  homeScore: {
    runs: { type: Number, default: 0 },
    wickets: { type: Number, default: 0 }
  },
  awayScore: {
    runs: { type: Number, default: 0 },
    wickets: { type: Number, default: 0 },
    overs: { type: Number }
  },
  batsmen: [{
    name: String,
    runs: Number,
    balls: Number,
    fours: Number,
    sixes: Number,
    isActive: Boolean
  }],
  bowler: {
    name: String,
    overs: Number,
    runs: Number,
    wickets: Number,
    economy: Number
  },
  currentPartnership: {
    runs: Number,
    balls: Number,
    player1: String,
    player2: String
  },
  fallOfWickets: [{
    score: String,
    over: Number,
    batsman: String
  }],
  ballByBall: [mongoose.Schema.Types.Mixed],
  runRateData: [{
    over: Number,
    IND: Number,
    AUS: Number
  }],
  type: { type: String, enum: ['live', 'recent', 'upcoming'], default: 'upcoming' },
  venue: { type: String },
  date: { type: String },
  time: { type: String }
}, { timestamps: true });

// --- News Schema ---
const NewsSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  category: { type: String, enum: ['Match Report', 'Player News', 'Series Update'], required: true },
  author: { type: String, required: true },
  date: { type: String },
  readTime: { type: String },
  likes: { type: Number, default: 0 },
  tags: [{ type: String }]
}, { timestamps: true });

// --- Team Schema ---
const TeamSchema = new mongoose.Schema({
  name: { type: String, required: true },
  countryCode: { type: String, required: true },
  color: { type: String },
  captain: { type: String },
  rating: { type: Number },
  form: [{ type: String }],
  squad: [{
    name: String,
    role: String
  }]
}, { timestamps: true });

// --- Ranking Schema ---
const RankingSchema = new mongoose.Schema({
  format: { type: String, enum: ['Test', 'ODI', 'T20'], required: true },
  category: { type: String, enum: ['Batsmen', 'Bowlers', 'All-rounders'], required: true },
  standings: [{
    rank: Number,
    player: String,
    country: String,
    rating: Number,
    change: String
  }]
}, { timestamps: true });

// --- User Schema (Admin Panel Auth) ---
const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'admin' }
}, { timestamps: true });

export const Player = mongoose.model('Player', PlayerSchema);
export const Match = mongoose.model('Match', MatchSchema);
export const News = mongoose.model('News', NewsSchema);
export const Team = mongoose.model('Team', TeamSchema);
export const Ranking = mongoose.model('Ranking', RankingSchema);
export const User = mongoose.model('User', UserSchema);
