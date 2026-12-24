import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Download } from 'lucide-react'
import { day, shown } from './api'
import { Empty, Section, Select, Table } from './ui'
import Chart, { csv } from './Chart'
import ProfileAnalytics from './ProfileAnalytics'

const batting = {
  matches: 'Matches',
  batInnings: 'Innings',
  notOuts: 'Not out',
  runs: 'Runs',
  balls: 'Balls faced',
  highest: 'Highest score',
  average: 'Average',
  strikeRate: 'Strike rate',
  hundreds: '100s',
  fifties: '50s',
  doubles: '200s',
  ducks: 'Ducks',
  fours: 'Fours',
  sixes: 'Sixes',
  boundaryPct: 'Boundary runs %',
  dots: 'Dot balls',
  dotPct: 'Dot balls %',
}
const bowling = {
  bowlInnings: 'Innings bowled',
  legal: 'Legal balls',
  conceded: 'Runs conceded',
  wickets: 'Wickets',
  economy: 'Economy',
  bowlingAverage: 'Average',
  bowlingStrikeRate: 'Strike rate',
}
const fielding = {
  catches: 'Catches',
  stumpings: 'Stumpings',
  runouts: 'Run-outs involved',
}
const score = (r) => r.runs + (r.outs ? '' : '*') + ' (' + r.balls + ')'
const figures = (r) => r.wickets + '/' + r.conceded
const rate = (r) => (r.balls ? ((100 * r.runs) / r.balls).toFixed(2) : null)

function Totals({ stats: s, bowlingView }) {
  const fields = bowlingView
    ? [
        'matches',
        'wickets',
        'economy',
        'bowlingAverage',
        'bowlingStrikeRate',
        'catches',
      ]
    : ['matches', 'runs', 'highest', 'average', 'strikeRate', 'wickets']
  return (
    <div className="record-totals panel">
      {fields.map((k) => (
        <div key={k}>
          <small>{batting[k] || bowling[k] || fielding[k]}</small>
          <b>{shown(s[k])}</b>
        </div>
      ))}
    </div>
  )
}

function RunMix({ stats: s }) {
  const parts = [
    [s.fours + (s.fours === 1 ? ' four' : ' fours'), s.fours * 4, '#39ce97'],
    [s.sixes + (s.sixes === 1 ? ' six' : ' sixes'), s.sixes * 6, '#64a9ff'],
    ['Other runs', s.runs - 4 * s.fours - 6 * s.sixes, '#b195ff'],
  ]
  return (
    <Section title="Run breakdown">
      <div className="run-total">
        <b>{s.runs}</b> runs from {s.balls} balls
      </div>
      {s.runs > 0 && (
        <div className="run-track" aria-hidden="true">
          {parts.map(
            ([label, runs, color]) =>
              runs > 0 && (
                <span key={label} style={{ flex: runs, background: color }} />
              ),
          )}
        </div>
      )}
      {parts.map(([label, runs, color]) => (
        <div className="run-line" key={label}>
          <span style={{ background: color }} />
          {label}
          <b>
            {runs} {runs === 1 ? 'run' : 'runs'}
          </b>
          <small>
            {s.runs ? ((100 * runs) / s.runs).toFixed(1) + '%' : '—'}
          </small>
        </div>
      ))}
    </Section>
  )
}
function Highlights({ bats, spells }) {
  const bestBat = [...bats].sort(
    (a, b) => b.runs - a.runs || a.outs - b.outs,
  )[0]
  const bestBowl = [...spells].sort(
    (a, b) => b.wickets - a.wickets || a.conceded - b.conceded,
  )[0]
  return (
    <Section title="Personal bests">
      {[
        ['Highest score', bestBat, score],
        ['Best bowling', bestBowl, figures],
      ].map(
        ([label, row, display]) =>
          row && (
            <Link
              className="record-best"
              key={label}
              to={'/matches/' + row.matchKey}
            >
              <small>{label}</small>
              <strong>{display(row)}</strong>
              <span>
                vs {row.opposition} · {day(row.date)}
              </span>
              <ArrowUpRight size={17} />
            </Link>
          ),
      )}
    </Section>
  )
}
function BowlingSummary({ spells, stats }) {
  return (
    <Section title="Bowling returns">
      <div className="run-total">
        <b>{stats.wickets}</b> wickets in {stats.bowlInnings} innings
      </div>
      <div className="run-line">
        Runs conceded<b>{stats.conceded}</b>
      </div>
      <div className="run-line">
        Legal balls<b>{stats.legal}</b>
      </div>
      <div className="run-line">
        Four-wicket innings<b>{spells.filter((r) => r.wickets === 4).length}</b>
      </div>
      <div className="run-line">
        Five or more wickets<b>{spells.filter((r) => r.wickets >= 5).length}</b>
      </div>
    </Section>
  )
}
function Overview({ player: p }) {
  const bats = p.history.filter((r) => r.batInnings)
  const spells = p.history.filter((r) => r.bowlInnings)
  const [showBat, setBat] = useState(
    !spells.length || (p.role !== 'Bowler' && bats.length > 0),
  )
  const recent = (showBat ? bats : spells).slice(-20)
  return (
    <>
      {bats.length > 0 && spells.length > 0 && (
        <div className="pills" role="group" aria-label="Innings focus">
          <button
            aria-pressed={showBat}
            className={showBat ? 'active' : ''}
            onClick={() => setBat(true)}
          >
            Batting
          </button>
          <button
            aria-pressed={!showBat}
            className={showBat ? '' : 'active'}
            onClick={() => setBat(false)}
          >
            Bowling
          </button>
        </div>
      )}
      <Totals stats={p.stats} bowlingView={!showBat} />
      {recent.length > 0 && (
        <div className="record-overview">
          <Chart
            title={
              showBat ? 'Recent batting innings' : 'Recent bowling innings'
            }
            series={showBat ? ['runs'] : ['wickets']}
            data={recent.map((r, i) => ({ ...r, name: String(i + 1) }))}
          />
          {showBat ? (
            <RunMix stats={p.stats} />
          ) : (
            <BowlingSummary spells={spells} stats={p.stats} />
          )}
        </div>
      )}
      <div className="record-overview">
        {recent.length > 0 && <Highlights bats={bats} spells={spells} />}
        <Section title="Fielding">
          <div className="field-metrics">
            {Object.entries(fielding).map(([k, label]) => (
              <div key={k}>
                <small>{label}</small>
                <b>{p.stats[k]}</b>
              </div>
            ))}
          </div>
        </Section>
      </div>
    </>
  )
}

function Statistics({ player: p }) {
  const cols =
    p.selectedFormat === 'all' && p.byFormat.length > 1
      ? [...p.byFormat, { format: 'Combined', stats: p.stats }]
      : p.byFormat
  return (
    <div className="record-tables">
      {Object.entries({
        Batting: batting,
        Bowling: bowling,
        Fielding: fielding,
      }).map(([name, fields]) => (
        <Section key={name} title={name}>
          <Table
            headers={['Metric', ...cols.map((c) => c.format)]}
            rows={Object.entries(fields).map(([key, label]) => [
              label,
              ...cols.map((c) =>
                c.format === p.selectedFormat || c.format === 'Combined' ? (
                  <strong className="record-selected">
                    {shown(c.stats?.[key])}
                  </strong>
                ) : (
                  c.stats?.[key]
                ),
              ),
            ])}
          />
        </Section>
      ))}
    </div>
  )
}

function MatchLog({ player: p }) {
  const [opponent, setOpponent] = useState('')
  const [skill, setSkill] = useState('')
  const [count, setCount] = useState('10')
  const rows = p.history
    .filter(
      (r) => (!opponent || r.opposition === opponent) && (!skill || r[skill]),
    )
    .reverse()
  const headers = [
    'Date',
    'Opponent',
    'Format',
    'Innings',
    'Runs (balls)',
    '4s',
    '6s',
    'Strike rate',
    'Wickets / runs',
    'Legal balls',
    'Catches',
    'Stumpings',
    'Run-outs',
    'Team',
    'Competition',
    'Venue',
  ]
  const cells = (r) => [
    r.opposition,
    r.format,
    r.innings,
    r.batInnings ? score(r) : null,
    r.batInnings ? r.fours : null,
    r.batInnings ? r.sixes : null,
    rate(r),
    r.bowlInnings ? figures(r) : null,
    r.bowlInnings ? r.legal : null,
    r.catches,
    r.stumpings,
    r.runouts,
    r.team,
    r.competition,
    r.venue,
  ]
  return (
    <Section
      title="Match log"
      extra={
        <button
          disabled={!rows.length}
          onClick={() =>
            csv(p.name + ' innings', [
              headers,
              ...rows.map((r) => [r.date, ...cells(r)]),
            ])
          }
        >
          <Download size={15} />
          CSV
        </button>
      }
    >
      <div className="filters">
        <Select
          label="Opposition"
          all="All teams"
          value={opponent}
          options={[...new Set(p.history.map((r) => r.opposition))].sort()}
          onChange={setOpponent}
        />
        <Select
          label="Activity"
          all="All innings"
          value={skill}
          onChange={setSkill}
          options={[
            ['batInnings', 'Batted'],
            ['bowlInnings', 'Bowled'],
          ]}
        />
        <Select
          label="Show"
          value={count}
          onChange={setCount}
          options={['5', '10', '20', 'All']}
        />
      </div>
      <p className="muted">
        {rows.length} matching innings · * Not out · Select a date to open the
        scorecard.
      </p>
      <Table
        headers={headers}
        rows={rows
          .slice(0, count === 'All' ? rows.length : Number(count))
          .map((r) => [
            <Link className="text-link" to={'/matches/' + r.matchKey}>
              {day(r.date)}
              <ArrowUpRight size={13} />
            </Link>,
            ...cells(r),
          ])}
      />
    </Section>
  )
}

function Analysis({ player: p }) {
  return (
    <>
      <ProfileAnalytics player={p} />
      <Section title="Player DNA and recent form">
        <p>
          Batting form index <strong>{shown(p.form.value)}</strong> ·{' '}
          {p.form.sample} recent innings
        </p>
        <p className="muted">
          Players with a similar role and performance in this selection. A
          smaller distance indicates a closer match.
        </p>
        {p.similar.length ? (
          p.similar.map((x) => (
            <Link
              className="list-link"
              key={x.key}
              to={
                '/players/' +
                x.key +
                '?format=' +
                encodeURIComponent(p.selectedFormat)
              }
            >
              {x.name}
              <b>{x.distance}</b>
            </Link>
          ))
        ) : (
          <Empty>
            More recorded innings and comparable players are needed.
          </Empty>
        )}
      </Section>
    </>
  )
}
export default function PlayerRecords({ player, tab }) {
  if (tab === 'Statistics') return <Statistics player={player} />
  if (!player.stats)
    return <Empty>No recorded innings for this selection.</Empty>
  if (tab === 'Matches') return <MatchLog player={player} />
  if (tab === 'Analysis') return <Analysis player={player} />
  return <Overview player={player} />
}
