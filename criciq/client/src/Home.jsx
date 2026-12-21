import Following from './Following'
import { motion, useReducedMotion } from 'framer-motion'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  CalendarDays,
  Users,
  Layers,
  ArrowUpRight,
  GitCompareArrows,
} from 'lucide-react'
import { useData, params, day } from './api'
import {
  PageTitle,
  Section,
  Hero,
  MatchCard,
  Empty,
  Load,
  PlayerRow,
} from './ui'
export default function Home() {
  const reduced = useReducedMotion()
  const [format, setFormat] = useState('')
  const q = useData('/dashboard?' + params({ format }), {
    refetchInterval: 30000,
  })
  return (
    <>
      <PageTitle
        title="Match dashboard"
        subtitle="Scores, fixtures and player performance at a glance."
      />
      <Load q={q}>
        {(d) => {
          const featured = d.live[0] || d.recent[0] || d.upcoming[0]
          return (
            <>
              <div className="format-bar">
                <div className="pills">
                  {['', ...d.formats].map((f) => (
                    <button
                      key={f}
                      className={format === f ? 'active' : ''}
                      onClick={() => setFormat(f)}
                    >
                      {f || 'All formats'}
                    </button>
                  ))}
                </div>
                <span className="mode">
                  <i />
                  {d.mode === 'demo' ? 'Demo workspace' : 'Production data'}
                </span>
              </div>
              <div className="dashboard-grid">
                <motion.div
                  initial={reduced ? false : { opacity: 0.65 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.18 }}
                  className="featured-wrap"
                >
                  {featured ? (
                    <Hero m={featured} />
                  ) : (
                    <Empty>
                      Import a historical match or connect a live feed to
                      populate the dashboard.
                    </Empty>
                  )}
                </motion.div>
                <Section title="Upcoming fixtures" to="/fixtures">
                  <div className="fixture-list">
                    {d.upcoming.length ? (
                      d.upcoming.slice(0, 3).map((m) => (
                        <Link key={m.key} to={'/matches/' + m.key}>
                          <span className="fixture-date">
                            <b>{m.date.slice(8, 10)}</b>
                            {new Date(m.date + 'T12:00:00Z').toLocaleDateString(
                              'en',
                              { month: 'short' },
                            )}
                          </span>
                          <span>
                            <small>
                              {m.format} · {m.competition || m.source}
                            </small>
                            <strong>{m.teams.join(' vs ')}</strong>
                            <small>{m.venue}</small>
                          </span>
                        </Link>
                      ))
                    ) : (
                      <Empty>No upcoming fixtures in this feed.</Empty>
                    )}
                  </div>
                </Section>
              </div>
              <div className="kpis">
                {[
                  [Activity, 'Live matches', d.liveCount, '/matches'],
                  [CalendarDays, 'Matches covered', d.matchCount, '/matches'],
                  [Users, 'Players tracked', d.playerCount, '/players'],
                  [
                    Layers,
                    'Competitions',
                    d.competitions.length,
                    '/tournaments',
                  ],
                ].map(([Icon, label, n, to]) => (
                  <Link key={label} to={to}>
                    <span className="metric-icon">
                      <Icon size={18} />
                    </span>
                    <div>
                      <small>{label}</small>
                      <b>{n}</b>
                    </div>
                    <ArrowUpRight size={14} />
                  </Link>
                ))}
              </div>
              <div className="dashboard-grid">
                <Section title="Match centre" to="/matches">
                  <div className="cards two">
                    {(d.live.length ? d.live : d.recent)
                      .slice(0, 2)
                      .map((m) => (
                        <MatchCard m={m} key={m.key} />
                      ))}
                  </div>
                  {!d.live.length && !d.recent.length && <Empty />}
                </Section>
                <Section title="Leading run scorers" to="/rankings">
                  {d.leaders.length ? (
                    d.leaders
                      .slice(0, 3)
                      .map((p, i) => <PlayerRow key={p.key} p={p} index={i} />)
                  ) : (
                    <Empty />
                  )}
                </Section>
              </div>
              <div className="dashboard-grid">
                <Section title="News desk" to="/news">
                  {d.news.length ? (
                    d.news.map((a) => (
                      <Link
                        className="list-link"
                        to={'/news/' + a.key}
                        key={a.key}
                      >
                        <div>
                          <small>
                            {a.category} · {day(a.date)}
                          </small>
                          <h3>{a.title}</h3>
                        </div>
                        <ArrowUpRight size={16} />
                      </Link>
                    ))
                  ) : (
                    <Empty>No published articles.</Empty>
                  )}
                </Section>
                <Section title="Player comparison">
                  <Link className="list-link" to="/compare">
                    <GitCompareArrows />
                    <strong>Compare up to four players</strong>
                    <ArrowUpRight size={16} />
                  </Link>
                </Section>
              </div>
              <Following matches={[...d.live, ...d.upcoming, ...d.recent]} />
            </>
          )
        }}
      </Load>
    </>
  )
}
