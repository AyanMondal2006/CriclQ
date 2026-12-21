import RankingArchive from './RankingArchive'
import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { io } from 'socket.io-client'
import { ArrowUpRight, Search } from 'lucide-react'
import {
  params,
  useData,
  useDelay,
  formatOvers,
  initials,
  day,
  shown,
  cache,
} from './api'
import {
  PageTitle,
  Section,
  Empty,
  Load,
  MatchCard,
  Table,
  Select,
  Save,
  Badge,
  PlayerRow,
} from './ui'
import LiveDetails from './LiveDetails'
import { TeamStats } from './TeamStats'
import ProfileAnalytics from './ProfileAnalytics'
import { exportScorecard } from './scorecard'
import Chart, { csv } from './Chart'
export function Players() {
  const [q, setQ] = useState(''),
    [url, setUrl] = useSearchParams(),
    s = useDelay(q)
  const filter = Object.fromEntries(url),
    page = Number(filter.page) || 1
  const data = useData('/players?' + params({ ...filter, q: s, limit: 18 }))
  const change = (k, v) => setUrl({ ...filter, page: '1', [k]: v })
  return (
    <>
      <PageTitle
        title="Player explorer"
        subtitle="Search the player registry and explore covered innings."
      />
      <div className="filters">
        <label>
          <span>Player name</span>
          <span className="search-field">
            <Search size={15} />
            <input
              value={q}
              placeholder="Search players"
              onChange={(e) => {
                setQ(e.target.value)
                if (page !== 1) change('page', '1')
              }}
            />
          </span>
        </label>
        {['team', 'format', 'role'].map((k) => (
          <Select
            key={k}
            label={k}
            value={filter[k] || ''}
            all={'All ' + k + 's'}
            options={data.data?.meta[k + 's'] || []}
            onChange={(v) => change(k, v)}
          />
        ))}
      </div>
      <Load q={data}>
        {(rows, meta) => (
          <>
            <div className="section-title">
              <h2>{meta.total} players</h2>
            </div>
            <div className="cards player-cards">
              {rows.map((p, i) => (
                <Link
                  className="panel player-card"
                  key={p.key}
                  to={'/players/' + p.key}
                >
                  <span className={'avatar color-' + (i % 4)}>
                    {initials(p.name)}
                  </span>
                  <strong>{p.name}</strong>
                  <small>
                    {p.role || 'Player'} · {p.teams.join(', ')}
                  </small>
                  <span className="row">
                    {p.formats.join(' · ')} <ArrowUpRight size={14} />
                  </span>
                </Link>
              ))}
            </div>
            {!rows.length && <Empty />}
            <div className="actions">
              <button
                disabled={page === 1}
                onClick={() => setUrl({ ...filter, page: String(page - 1) })}
              >
                Previous
              </button>
              <small>Page {page}</small>
              <button
                disabled={page * 18 >= meta.total}
                onClick={() => setUrl({ ...filter, page: String(page + 1) })}
              >
                Next
              </button>
            </div>
          </>
        )}
      </Load>
    </>
  )
}
export function Profile() {
  const { key } = useParams(),
    [url, set] = useSearchParams(),
    format = url.get('format') || ''
  const q = useData('/players/' + key + '?' + params({ format }))
  return (
    <Load q={q}>
      {(p) => (
        <>
          <PageTitle
            title={p.name}
            subtitle={[p.role, ...p.teams, p.source]
              .filter(Boolean)
              .join(' · ')}
          >
            <Save
              kind="favourites"
              item={{ key, label: p.name, href: '/players/' + key }}
            />
          </PageTitle>
          <div className="pills">
            {p.formats.map((f) => (
              <button
                key={f}
                className={p.selectedFormat === f ? 'active' : ''}
                onClick={() => set({ format: f })}
              >
                {f}
              </button>
            ))}
          </div>
          {p.stats ? (
            <>
              <Metrics
                obj={p.stats}
                fields={[
                  'matches',
                  'runs',
                  'average',
                  'strikeRate',
                  'wickets',
                  'economy',
                  'fours',
                  'sixes',
                ]}
              />
              <Chart
                title="Recent batting innings"
                data={p.history
                  .filter((r) => r.batInnings)
                  .slice(-20)
                  .map((r, i) => ({ ...r, name: String(i + 1) }))}
              />
              <Section title="Batting and bowling figures">
                <Table
                  headers={['Metric', 'Value']}
                  rows={[
                    'batInnings',
                    'balls',
                    'notOuts',
                    'highest',
                    'hundreds',
                    'fifties',
                    'ducks',
                    'boundaryPct',
                    'dotPct',
                    'legal',
                    'conceded',
                    'bowlingAverage',
                    'bowlingStrikeRate',
                    'catches',
                    'stumpings',
                    'runouts',
                  ].map((k) => [label(k), shown(p.stats[k])])}
                />
              </Section>
            </>
          ) : (
            <Empty>No delivery-level figures for this format.</Empty>
          )}
          {p.history.length > 0 && <ProfileAnalytics player={p} />}
          <Section title="Player DNA and recent form">
            <p>
              Batting form index <strong>{shown(p.form.value)}</strong> ·{' '}
              {p.form.sample} recent innings
            </p>
            <p className="muted">
              Nearest players by standardized performance within this role and
              format. Smaller distance means more similar.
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
              <Empty>Insufficient comparable players or role data.</Empty>
            )}
          </Section>
          <small className="muted">
            Statistics cover the imported innings for this format. Source:{' '}
            {p.source}.
          </small>
        </>
      )}
    </Load>
  )
}
export const label = (s) =>
  s.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase())
export function Metrics({ obj, fields }) {
  return (
    <div className="stats-grid">
      {fields.map((k) => (
        <div key={k}>
          <small>{label(k)}</small>
          <b>{shown(obj[k])}</b>
        </div>
      ))}
    </div>
  )
}
export function Matches({ fixtures = false }) {
  const [url, set] = useSearchParams(),
    state = fixtures ? 'upcoming' : url.get('state') || 'live',
    page = Number(url.get('page')) || 1
  const q = useData('/matches/' + state + '?' + params({ page, limit: 18 }), {
    refetchInterval: 30000,
  })
  return (
    <>
      <PageTitle
        title={fixtures ? 'Fixtures' : 'Match centre'}
        subtitle="Match schedules, scores and innings analysis."
      />
      {!fixtures && (
        <div className="pills">
          {['live', 'upcoming', 'recent'].map((v) => (
            <button
              key={v}
              className={state === v ? 'active' : ''}
              onClick={() => set({ state: v })}
            >
              {v === 'recent' ? 'Completed' : label(v)}
            </button>
          ))}
        </div>
      )}
      <Load q={q}>
        {(ms, meta) => (
          <>
            {ms.length ? (
              <div className="cards">
                {ms.map((m) => (
                  <MatchCard key={m.key} m={m} />
                ))}
              </div>
            ) : (
              <Empty>No {state} matches in the current feed.</Empty>
            )}
            {meta.total > 18 && (
              <div className="actions">
                <button
                  disabled={page <= 1}
                  onClick={() => set({ state, page: String(page - 1) })}
                >
                  Previous
                </button>
                <button
                  disabled={page * 18 >= meta.total}
                  onClick={() => set({ state, page: String(page + 1) })}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </Load>
    </>
  )
}
export function MatchDetail() {
  const { key } = useParams(),
    [index, setIndex] = useState(null),
    [tab, setTab] = useState('Scorecard'),
    [online, setOnline] = useState(false)
  const url = '/matches/' + key
  const q = useData(url, { refetchInterval: online ? 60000 : 15000 })
  useEffect(() => {
    const socket = io({ autoConnect: false }),
      seen = new Set()
    const update = (m) => {
      if (m.key === key && !seen.has(m.revision)) {
        seen.add(m.revision)
        cache.invalidateQueries({ queryKey: [url] })
      }
    }
    socket.on('connect', () => {
      setOnline(true)
      socket.emit('match:subscribe', key)
    })
    socket.on('disconnect', () => setOnline(false))
    socket.on('match:snapshot', update)
    socket.on('match:score:update', update)
    socket.connect()
    return () => {
      socket.emit('match:unsubscribe', key)
      socket.disconnect()
    }
  }, [key, url])
  return (
    <>
      {q.data && q.isRefetchError && (
        <p role="status">Update failed. Showing the last received score.</p>
      )}
      <Load q={{ ...q, isError: q.isError && !q.data }}>
        {(m) => {
          const inning =
              m.scores.find((s) => s.innings === index) || m.scores.at(-1),
            n = (id) => m.names[id] || id
          const lines = m.lines.filter((l) => l.innings === inning?.innings),
            bats = lines.filter((l) => l.stat.batInnings),
            bowl = lines.filter((l) => l.stat.bowlInnings)
          const bRows = bats.map((l) => [
            n(l.player),
            l.stat.runs,
            l.stat.balls,
            l.stat.fours,
            l.stat.sixes,
            l.stat.outs ? 'Out' : 'Not out',
          ])
          const board = [
            ['Batter', 'Runs', 'Balls', '4s', '6s', 'Status'],
            ...bRows,
          ]
          return (
            <>
              <PageTitle
                title={m.title}
                subtitle={[m.competition, m.format, m.venue, day(m.date)]
                  .filter(Boolean)
                  .join(' · ')}
              >
                <Save
                  kind="watchlist"
                  item={{ key, label: m.title, href: url }}
                />
              </PageTitle>
              <div className="panel">
                <div className="section-title">
                  <Badge state={m.state} />
                  <small>
                    {m.source} · {new Date(m.feedUpdatedAt).toLocaleString()}
                  </small>
                </div>
                {m.scores.map((s) => (
                  <div className="big-score" key={s.innings}>
                    <strong>
                      {s.team} {s.superOver ? '· Super over' : ''}
                    </strong>
                    <b>
                      {s.runs}/{s.wickets}{' '}
                      <small>
                        ({formatOvers(s.legal, m.ballsPerOver)} ov)
                        {s.declared ? ' dec' : ''}
                      </small>
                    </b>
                  </div>
                ))}
                <p>{m.result || m.toss}</p>
                {m.playerOfMatch?.length > 0 && (
                  <p>Player of the match · {m.playerOfMatch.join(', ')}</p>
                )}
                {m.state === 'live' && (
                  <small>
                    {online
                      ? 'Connected to match updates'
                      : 'Reconnecting · polling for updates'}
                  </small>
                )}
              </div>
              <LiveDetails match={m} />
              <div className="toolbar">
                <div className="pills">
                  {['Scorecard', 'Commentary', 'Analysis', 'Squads'].map(
                    (t) => (
                      <button
                        key={t}
                        className={t === tab ? 'active' : ''}
                        onClick={() => setTab(t)}
                      >
                        {t}
                      </button>
                    ),
                  )}
                </div>
                {inning && (
                  <Select
                    label="Innings"
                    value={inning.innings}
                    options={m.scores.map((s) => [
                      s.innings,
                      s.innings + ' · ' + s.team,
                    ])}
                    onChange={(v) => setIndex(Number(v))}
                  />
                )}
              </div>
              {tab === 'Scorecard' && (
                <>
                  <Section
                    title="Batting scorecard"
                    extra={
                      bRows.length > 0 && (
                        <div className="actions">
                          <button
                            onClick={() => exportScorecard(m, inning, lines)}
                          >
                            Scorecard PNG
                          </button>
                          <button onClick={() => csv('scorecard', board)}>
                            Export CSV
                          </button>
                        </div>
                      )
                    }
                  >
                    <Table headers={board[0]} rows={bRows} />
                  </Section>
                  <Section title="Bowling scorecard">
                    <Table
                      headers={['Bowler', 'Overs', 'Runs', 'Wickets']}
                      rows={bowl.map((l) => [
                        n(l.player),
                        formatOvers(l.stat.legal, m.ballsPerOver),
                        l.stat.conceded,
                        l.stat.wickets,
                      ])}
                    />
                  </Section>
                  {inning && (
                    <section className="panel">
                      <h2>Innings details</h2>
                      <p>
                        Extras ·{' '}
                        {Object.entries(inning.extras || {})
                          .map(([k, v]) => v + ' ' + k)
                          .join(', ') || 'No breakdown supplied'}
                      </p>
                      {inning.target && (
                        <p>
                          Target · {inning.target.runs} in {inning.target.overs}{' '}
                          overs
                        </p>
                      )}
                    </section>
                  )}
                </>
              )}
              {tab === 'Commentary' && (
                <Section title="Recent deliveries">
                  {m.commentary.filter((b) => b.innings === inning?.innings)
                    .length ? (
                    m.commentary
                      .filter((b) => b.innings === inning.innings)
                      .map((b) => (
                        <div className="list-link" key={b.seq}>
                          <span className="ball">
                            {b.wickets.length ? 'W' : b.total}
                          </span>
                          <div>
                            <strong>
                              {n(b.bowler)} to {n(b.batter)}
                            </strong>
                            <small>
                              Over {b.over + 1} ·{' '}
                              {b.wickets[0]?.kind ||
                                b.total + ' run' + (b.total === 1 ? '' : 's')}
                            </small>
                          </div>
                        </div>
                      ))
                  ) : (
                    <Empty>No deliveries supplied for this innings.</Empty>
                  )}
                </Section>
              )}
              {tab === 'Analysis' && (
                <>
                  <Chart
                    title="Runs per over"
                    data={inning?.overs || []}
                    x="over"
                  />
                  <Chart
                    title="Innings progression"
                    data={inning?.overs || []}
                    type="area"
                    x="over"
                    series={['cumulative']}
                  />
                  <Chart
                    title="Run rate"
                    data={inning?.overs || []}
                    type="line"
                    x="over"
                    series={['rate']}
                  />
                  <Section title="Fall of wickets">
                    <Table
                      headers={['Batter', 'Score', 'Over', 'Dismissal']}
                      rows={(inning?.falls || []).map((w) => [
                        n(w.player),
                        w.score,
                        w.over,
                        w.kind,
                      ])}
                    />
                  </Section>
                  <Section title="Partnerships">
                    <Table
                      headers={['Pair', 'Runs', 'Balls']}
                      rows={(inning?.partnerships || []).map((p) => [
                        p.pair.split(' & ').map(n).join(' & '),
                        p.runs,
                        p.balls,
                      ])}
                    />
                  </Section>
                </>
              )}
              {tab === 'Squads' && (
                <Section title="Match squads">
                  {Object.keys(m.squads || {}).length ? (
                    Object.entries(m.squads).map(([t, keys]) => (
                      <div key={t}>
                        <h3>{t}</h3>
                        <p>{keys.map(n).join(' · ')}</p>
                      </div>
                    ))
                  ) : (
                    <Empty>Squads have not been supplied.</Empty>
                  )}
                </Section>
              )}
            </>
          )
        }}
      </Load>
    </>
  )
}
export function Directory({ kind }) {
  const { key } = useParams(),
    q = useData('/' + kind + (key ? '/' + encodeURIComponent(key) : ''))
  const title = {
    teams: 'Teams',
    tournaments: 'Tournament centre',
    news: 'News desk',
  }[kind]
  return (
    <Load q={q}>
      {(d) =>
        !key ? (
          <>
            <PageTitle title={title} />
            {d.length ? (
              <div className="cards">
                {d.map((x) => (
                  <Link
                    className="panel list-card"
                    key={x.key}
                    to={'/' + kind + '/' + x.key}
                  >
                    <small>{x.category || x.formats?.join(' · ')}</small>
                    <h2>{x.name || x.title}</h2>
                    <p>
                      {kind === 'news'
                        ? x.summary
                        : x.matches + ' covered matches'}
                    </p>
                    <span className="text-link">
                      Open <ArrowUpRight size={14} />
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <Empty>No published records.</Empty>
            )}
          </>
        ) : kind === 'news' ? (
          <>
            <PageTitle
              title={d.title}
              subtitle={[d.publisher, d.category, day(d.date)].join(' · ')}
            />
            <section className="panel">
              <p>{d.summary}</p>
              {d.url && (
                <a href={d.url} target="_blank" rel="noreferrer">
                  Read original article ↗
                </a>
              )}
              <Save
                kind="bookmarks"
                item={{ key: d.key, label: d.title, href: '/news/' + d.key }}
              />
            </section>
          </>
        ) : (
          <>
            <PageTitle title={d.name}>
              {kind === 'teams' && (
                <Save
                  kind="favourites"
                  item={{
                    key: d.name,
                    label: d.name,
                    href: '/teams/' + encodeURIComponent(d.name),
                  }}
                />
              )}
            </PageTitle>
            {d.info && (
              <Section
                title={
                  kind === 'teams' ? 'Team information' : 'Season information'
                }
              >
                {Object.entries(d.info)
                  .filter(([k]) =>
                    ['captain', 'coach', 'season', 'rules'].includes(k),
                  )
                  .map(([k, v]) => (
                    <p key={k}>
                      {label(k)} · {v}
                    </p>
                  ))}
                <a href={d.info.url} target="_blank" rel="noreferrer">
                  Source publication ↗
                </a>
              </Section>
            )}
            {kind === 'teams' && <TeamStats team={d} />}
            {kind === 'teams' ? (
              <Section title="Players in covered squads">
                <div className="chips">
                  {d.squad.map((p) => (
                    <Link to={'/players/' + p.key} key={p.key}>
                      {p.name}
                    </Link>
                  ))}
                </div>
              </Section>
            ) : (
              <Section title="Standings">
                <Table
                  headers={['Team', 'Played', 'Points', 'NRR']}
                  rows={d.standings.map((s) => [
                    s.team,
                    s.played,
                    s.points,
                    s.nrr,
                  ])}
                />
              </Section>
            )}
            <Section title="Fixtures and results">
              <div className="cards">
                {d.matches.map((m) => (
                  <MatchCard m={m} key={m.key} />
                ))}
              </div>
            </Section>
          </>
        )
      }
    </Load>
  )
}
export function Rankings() {
  const [metric, setMetric] = useState('runs'),
    [format, setFormat] = useState('')
  const formats = useData('/players?limit=1'),
    q = useData('/rankings?' + params({ metric, format, limit: 50 }))
  return (
    <>
      <PageTitle
        title="Performance rankings"
        subtitle="CricIQ leaderboards calculated from recorded deliveries."
      />
      <div className="filters">
        <Select
          label="Metric"
          value={metric}
          options={['runs', 'wickets', 'sixes', 'fours']}
          onChange={setMetric}
        />
        <Select
          label="Format"
          value={format}
          options={formats.data?.meta.formats || []}
          all="All formats"
          onChange={setFormat}
        />
      </div>
      <Section title="Leaderboard">
        <Load q={q}>
          {(rows) =>
            rows.length ? (
              rows.map((p, i) => (
                <PlayerRow key={p.key} p={p} index={i} metric={metric} />
              ))
            ) : (
              <Empty />
            )
          }
        </Load>
      </Section>
      <RankingArchive />
    </>
  )
}
