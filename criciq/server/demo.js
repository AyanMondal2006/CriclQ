import { normalize, publish } from './ingest.js'
import {
  Article,
  Match,
  Player,
  Question,
  Rules,
  Standing,
  mode,
} from './db.js'
const rosters = {
  'Mumbai Waves': [
    'Arjun Mehta',
    'Dev Kapoor',
    'Kabir Shah',
    'Nikhil Batra',
    'Ravi Nair',
    'Aman Joshi',
    'Yash Sethi',
    'Ishan Rao',
    'Vihaan Sen',
    'Akash Suri',
    'Om Malhotra',
  ],
  'Bengaluru Royals': [
    'Kiran Kumar',
    'Aryan Das',
    'Jay Anand',
    'Rahul Bose',
    'Neel Dutt',
    'Manav Iyer',
    'Rohan Pal',
    'Aditya Kale',
    'Varun Nath',
    'Harsh Gill',
    'Vivek Paul',
  ],
  'Chennai Kings': [
    'Surya Raman',
    'Ashwin Bala',
    'Raj Menon',
    'Ajay Roy',
    'Hemant Dev',
    'Lalit Verma',
    'Vijay Murthy',
    'Anil Jain',
    'Mohan Raju',
    'Sahil Bhatt',
    'Siddharth Ali',
  ],
  'Delhi Capitals XI': [
    'Pranav Rai',
    'Samir Khan',
    'Anuj Gupta',
    'Sanjay Mathur',
    'Vikram Seth',
    'Rishav Garg',
    'Shiv Malik',
    'Naveen Puri',
    'Sagar Dixit',
    'Arun Bedi',
    'Deep Dubey',
  ],
}
const teams = Object.keys(rosters)
const id = (name) => name.toLowerCase().replaceAll(' ', '-')
const role = (i) =>
  i === 0 ? 'Wicketkeeper' : i < 5 ? 'Batter' : i < 8 ? 'All-rounder' : 'Bowler'
function simulatedInnings(team, other, seed, maxBalls, target = Infinity) {
  const overs = []
  let strike = 0,
    nonStrike = 1,
    next = 2,
    runs = 0,
    state = seed + 12345
  for (let n = 0; n < maxBalls && next <= 11 && runs < target; n++) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    const v = state % 100,
      bat = v < 27 ? 0 : v < 63 ? 1 : v < 72 ? 2 : v < 93 ? 4 : 6,
      wicket = v < 4
    const over = Math.floor(n / 6)
    if (n % 6 === 0) overs.push({ over, deliveries: [] })
    const d = {
      batter: rosters[team][strike],
      non_striker: rosters[team][nonStrike],
      bowler: rosters[other][6 + (over % 5)],
      runs: { batter: bat, extras: 0, total: bat },
    }
    if (wicket) {
      d.wickets = [{ kind: 'bowled', player_out: d.batter }]
      strike = next++
    }
    if (bat % 2 === 1) [strike, nonStrike] = [nonStrike, strike]
    if (n % 6 === 5) [strike, nonStrike] = [nonStrike, strike]
    runs += bat
    overs.at(-1).deliveries.push(d)
  }
  return { inning: { team, overs }, runs, wickets: next - 2 }
}
export function sampleMatch(n, state, date, step = 68) {
  const pair =
    n === 0
      ? [teams[0], teams[1]]
      : n === 1
        ? [teams[2], teams[3]]
        : [teams[n % 4], teams[(n + 1 + (n % 3)) % 4]]
  const [a, b] = pair,
    seed = 7901 + n * 332
  const format = n > 2 && n % 4 === 0 ? 'ODI' : 'T20'
  const limit = format === 'ODI' ? 300 : 120
  const first = simulatedInnings(a, b, seed, limit),
    second = simulatedInnings(
      b,
      a,
      seed + 430,
      state === 'live' ? step : limit,
      first.runs + 1,
    )
  const done =
    state === 'recent' ||
    (state === 'live' &&
      (step >= limit || second.runs > first.runs || second.wickets >= 10))
  const outcome = !done
    ? {}
    : second.runs > first.runs
      ? { winner: b, by: { wickets: 10 - second.wickets } }
      : first.runs === second.runs
        ? { result: 'Tie' }
        : { winner: a, by: { runs: first.runs - second.runs } }
  const info = {
    teams: pair,
    team_type: 'club',
    dates: [date],
    match_type: format,
    balls_per_over: 6,
    venue: n % 2 ? 'Marina Cricket Ground' : 'Harbour Oval, Mumbai',
    players: { [a]: rosters[a], [b]: rosters[b] },
    registry: {
      people: Object.fromEntries(
        pair.flatMap((t) => rosters[t]).map((name) => [name, id(name)]),
      ),
    },
    toss: { winner: a, decision: 'bat' },
    event: { name: format === 'ODI' ? 'One-Day Trophy' : 'Premier T20 Cup' },
    outcome,
  }
  second.inning.target = { runs: first.runs + 1, overs: limit / 6 }
  const record = normalize(
    {
      info,
      innings: state === 'upcoming' ? [] : [first.inning, second.inning],
    },
    'match-' + n,
    'Demo',
  )
  Object.assign(record.match, {
    state: done ? 'recent' : state,
    replayStep: step,
  })
  return record
}
export async function seedQuestions() {
  const questions = [
    [
      'legal',
      'How many legal balls make up a standard over?',
      ['4', '5', '6', '8'],
      2,
      'A standard over contains six legal deliveries. Wides and no-balls do not count.',
    ],
    [
      'average',
      'A batter has 120 runs and three dismissals. What is their batting average?',
      ['30', '40', '60', '120'],
      1,
      'Batting average divides runs by dismissals.',
    ],
    [
      'overs',
      'How many legal deliveries does 12.4 overs represent?',
      ['72', '76', '74', '124'],
      1,
      'Twelve complete overs give 72 balls. The remaining four bring the total to 76.',
    ],
    [
      'wicket',
      'Which dismissal is credited to the bowler?',
      ['Run out', 'Retired hurt', 'Bowled', 'Obstructing the field'],
      2,
      'Bowled is credited to the bowler.',
    ],
  ]
  for (const [key, prompt, options, answer, explanation] of questions)
    await Question.updateOne(
      { key },
      {
        $setOnInsert: {
          key,
          prompt,
          options,
          answer,
          explanation,
          level: key === 'legal' ? 'Starter' : 'Intermediate',
        },
      },
      { upsert: true },
    )
}
export async function seedDemo() {
  if (mode !== 'demo') throw Error('Demo seed requires DATA_MODE=demo')
  await seedQuestions()
  for (let n = 0; n < 26; n++) {
    const key = 'demo-match-' + n
    if (await Match.exists({ key, revision: { $exists: true } })) continue
    const date = new Date(
      Date.now() + (n < 2 ? 0 : n < 5 ? n - 1 : 4 - n) * 86400000,
    )
      .toISOString()
      .slice(0, 10)
    const record = sampleMatch(
      n,
      n < 2 ? 'live' : n < 5 ? 'upcoming' : 'recent',
      date,
    )
    await publish(record)
    const players = record.match.teams.flatMap((team) =>
      rosters[team].map((name, i) => ({
        key: 'demo-' + id(name),
        name,
        team,
        role: role(i),
        credits: 8 + (i % 5) * 0.5,
        estimate: 34 + ((i * 7 + n) % 32),
      })),
    )
    await Rules.updateOne(
      { match: key },
      {
        $set: {
          match: key,
          players,
          budget: 100,
          teamMax: 7,
          minimum: { Wicketkeeper: 1, Batter: 3, 'All-rounder': 1, Bowler: 3 },
          source: 'Synthetic demo projections',
        },
      },
      { upsert: true },
    )
    await Player.bulkWrite(
      players.map((p) => ({
        updateOne: {
          filter: { key: p.key },
          update: { $set: { role: p.role } },
        },
      })),
    )
  }
  for (const [i, team] of teams.entries())
    await Standing.updateOne(
      { competition: 'Premier T20 Cup', team },
      {
        $set: {
          points: 12 - i * 2,
          played: 8,
          nrr: [0.72, 0.42, -0.15, -0.99][i],
          source: 'Synthetic demo table',
        },
      },
      { upsert: true },
    )
  await Article.updateOne(
    { key: 'demo-season-guide' },
    {
      $setOnInsert: {
        key: 'demo-season-guide',
        title: 'The Premier T20 Cup field guide',
        summary:
          'Meet the four squads in this simulated season and explore their innings in the match centre.',
        publisher: 'CricIQ Demo Desk',
        category: 'Tournament preview',
        source: 'Demo',
        date: new Date().toISOString().slice(0, 10),
      },
    },
    { upsert: true },
  )
}
export async function advanceDemo(notify) {
  if (mode !== 'demo') return
  for (const m of await Match.find({ state: 'live', source: 'Demo' }).lean()) {
    const n = Number(m.key.split('-').at(-1)),
      record = sampleMatch(n, 'live', m.date, m.replayStep + 1)
    const updated = await publish(record)
    await notify(updated, m)
  }
}
