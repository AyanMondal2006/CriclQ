import { Button } from './Button'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  ChevronRight,
  Bookmark,
  AlertCircle,
  Inbox,
  Check,
  MapPin,
} from 'lucide-react'
import { api, cache, message, formatOvers, initials, day, useMe } from './api'
export function PageTitle({ title, subtitle, children }) {
  return (
    <header className="page-title">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children}
    </header>
  )
}
export function Section({ title, to, children, extra }) {
  return (
    <section className="panel">
      <div className="section-title">
        <h2>{title}</h2>
        {to ? (
          <Link className="text-link" to={to}>
            View all <ChevronRight size={15} />
          </Link>
        ) : (
          extra
        )}
      </div>
      {children}
    </section>
  )
}
export function Empty({ children = 'No records match these filters.' }) {
  return (
    <div className="empty">
      <Inbox size={22} />
      <span>{children}</span>
    </div>
  )
}
export function Load({ q, children }) {
  if (q.isPending)
    return (
      <div className="skeleton" role="status">
        Loading cricket data…
      </div>
    )
  if (q.isError)
    return (
      <div className="empty" role="alert">
        <AlertCircle size={20} />
        {message(q.error)}
        <button onClick={() => q.refetch()}>Retry</button>
      </div>
    )
  return children(q.data.data, q.data.meta || {})
}
export function Badge({ state }) {
  return (
    <span className={'badge ' + state}>
      {state === 'live' && <i />}
      {{ recent: 'Final', live: 'Live', upcoming: 'Upcoming' }[state] || state}
    </span>
  )
}
export function TeamMark({ name, index = 0 }) {
  return (
    <span aria-hidden="true" className={'team-mark color-' + (index % 4)}>
      {initials(name)}
    </span>
  )
}
export function MatchCard({ m }) {
  return (
    <Link className="match-card" to={'/matches/' + m.key}>
      <div className="row">
        <Badge state={m.state} />
        <small>
          {m.format} · {m.competition || m.source}
        </small>
      </div>
      {m.teams.map((t, i) => {
        const score = m.scores
          .filter((s) => s.team === t || s.team.startsWith(t + ' Inning'))
          .at(-1)
        return (
          <div className="team-score" key={t}>
            <TeamMark name={t} index={i} />
            <strong>{t}</strong>
            <b>{score ? score.runs + '/' + score.wickets : '—'}</b>
          </div>
        )
      })}
      <small className="muted">{m.result || day(m.date)}</small>
    </Link>
  )
}
export function PlayerRow({ p, index, metric = 'runs' }) {
  return (
    <Link className="player-row" to={'/players/' + p.key}>
      <span className="rank">{String(index + 1).padStart(2, '0')}</span>
      <span className={'avatar color-' + (index % 4)}>{initials(p.name)}</span>
      <span>
        <strong>{p.name}</strong>
        <small>{p.teams?.join(' · ') || p.role}</small>
      </span>
      <b>
        {p.stats?.[metric] ?? '—'}
        <small>{metric}</small>
      </b>
    </Link>
  )
}
export function Save({ kind, item }) {
  const [status, set] = useState(''),
    me = useMe()
  if (!me)
    return (
      <Link
        className="btn"
        to={
          '/account?next=' +
          encodeURIComponent(location.pathname + location.search)
        }
      >
        <Bookmark size={15} /> Sign in to save
      </Link>
    )
  return (
    <>
      <button
        onClick={async () => {
          try {
            await api('/users/me/' + kind, 'PUT', item)
            await cache.invalidateQueries({ queryKey: ['/users/me/' + kind] })
            set('Saved')
          } catch (e) {
            set(message(e))
          }
        }}
      >
        {status === 'Saved' ? <Check size={15} /> : <Bookmark size={15} />}{' '}
        {status === 'Saved' ? 'Saved' : 'Save'}
      </button>
      {status && status !== 'Saved' && <small role="alert">{status}</small>}
    </>
  )
}
export function Hero({ m }) {
  const score = m.scores.at(-1)
  return (
    <article className="feature">
      <div className="hero-shade" />
      <div className="feature-content">
        <div className="row">
          <Badge state={m.state} />
          <span className="hero-format">
            {m.competition || m.format} · {m.format}
          </span>
        </div>
        <h2>
          {m.teams[0]} <em>vs</em> {m.teams[1]}
        </h2>
        {score && (
          <div
            className="hero-score"
            aria-label={score.team + ' innings score'}
          >
            {score.runs}
            <span>/{score.wickets}</span>{' '}
            <small>({formatOvers(score.legal, m.ballsPerOver)} ov)</small>
          </div>
        )}
        <p>
          {score && !m.result && <strong>{score.team} · </strong>}
          {m.result || (
            <>
              <MapPin size={14} /> {m.venue}
            </>
          )}
        </p>
        <Button asChild>
          <Link to={'/matches/' + m.key}>
            Match centre <ArrowUpRight size={16} />
          </Link>
        </Button>
      </div>
    </article>
  )
}
export function Table({ headers, rows }) {
  return rows.length ? (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {headers.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((x, j) => (
                <td key={j}>{x ?? '—'}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <Empty />
  )
}
export function Select({ label, value, onChange, options, all }) {
  return (
    <label>
      {label}
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {all && <option value="">{all}</option>}
        {options.map((o) => {
          const [v, t] = Array.isArray(o) ? o : [o, o]
          return (
            <option key={v} value={v}>
              {t}
            </option>
          )
        })}
      </select>
    </label>
  )
}
