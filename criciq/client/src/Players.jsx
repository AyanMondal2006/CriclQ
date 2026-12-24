import { useState } from 'react'
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowUpRight,
  Camera,
  ChevronLeft,
  ChevronRight,
  GitCompareArrows,
  LayoutGrid,
  List,
  Search,
  X,
} from 'lucide-react'
import { day, params, shown, useData, useDelay } from './api'
import { Empty, Load, PageTitle, Save, Select, Table } from './ui'
import { kitColor, PhotoEditor, Portrait } from './PlayerPortrait'
import PlayerRecords from './PlayerRecords'
import './players.css'

const sorts = [
  ['runs', 'Most runs'],
  ['wickets', 'Most wickets'],
  ['highest', 'Highest score'],
  ['sixes', 'Most sixes'],
  ['matches', 'Most matches'],
  ['name', 'Name A–Z'],
]
const pageSize = 12
const photoLabel = (p) =>
  p.personalPhoto || p.sharedPhoto ? 'Edit photo' : 'Add photo'
const playerLink = (p, format) =>
  '/players/' + p.key + '?' + params({ format: format || 'all' })

function PlayerCard({ p, format, edit, sort, back }) {
  const stats = p.stats
  const fields = [
    ['matches', 'Matches'],
    ['runs', 'Runs'],
    ['wickets', 'Wickets'],
  ]
  if (sort === 'highest' || sort === 'sixes')
    fields[2] = [sort, sort === 'highest' ? 'High score' : 'Sixes']
  return (
    <article className="roster-card" style={kitColor(p)}>
      <Link to={playerLink(p, format)} state={{ back }}>
        <div className="roster-identity">
          <div>
            <span className="kit-role">
              {p.role || p.formats.join(' · ') || 'Player'}
            </span>
            <h2>{p.name}</h2>
            <small>{p.teams.join(' · ')}</small>
          </div>
          <div className="roster-image">
            <Portrait player={p} />
          </div>
        </div>
        <div className="roster-figures">
          {fields.map(([key, name]) => (
            <div className={key === sort ? 'emphasis' : ''} key={key}>
              <small>{name}</small>
              <b>{shown(stats?.[key])}</b>
            </div>
          ))}
          <ArrowUpRight size={17} />
        </div>
      </Link>
      <button
        className="roster-camera"
        aria-label={photoLabel(p) + ' for ' + p.name}
        title={photoLabel(p)}
        onClick={() => edit(p)}
      >
        <Camera size={15} />
      </button>
    </article>
  )
}

export function Players() {
  const [url, setUrl] = useSearchParams()
  const v = Object.fromEntries(url)
  const [edit, setEdit] = useState(null)
  const sort = v.sort || 'runs'
  const list = v.view === 'list'
  const query = useDelay(v.q)
  const page = Number(v.page) || 1
  const data = useData(
    '/players?' +
      params({
        q: query,
        team: v.team,
        role: v.role,
        format: v.format,
        sort,
        include: 'stats',
        page,
        limit: pageSize,
      }),
    { placeholderData: (previous) => previous },
  )
  function change(key, value) {
    const next = new URLSearchParams(url)
    if (key !== 'view') next.delete('page')
    if (value) next.set(key, value)
    else next.delete(key)
    setUrl(next, { replace: key === 'q' })
  }
  const back = '/players' + (url.size ? '?' + url : '')
  return (
    <>
      <PageTitle
        title="Player explorer"
        subtitle="Explore batting, bowling and fielding across recorded matches."
      >
        <div className="pills" role="group" aria-label="Player layout">
          {[
            [false, LayoutGrid, 'Cards'],
            [true, List, 'Table'],
          ].map(([active, Icon, name]) => (
            <button
              key={name}
              aria-pressed={list === active}
              className={list === active ? 'active' : ''}
              onClick={() => change('view', active ? 'list' : '')}
            >
              <Icon size={15} />
              {name}
            </button>
          ))}
        </div>
      </PageTitle>
      <div className="roster-filters filters">
        <label>
          Player name
          <span className="search-field">
            <Search size={17} />
            <input
              type="search"
              value={v.q || ''}
              placeholder="Search players"
              onChange={(e) => change('q', e.target.value)}
            />
          </span>
        </label>
        {['team', 'format', 'role'].map((k) => (
          <Select
            key={k}
            label={k[0].toUpperCase() + k.slice(1)}
            all={'All ' + k + 's'}
            value={v[k] || ''}
            options={data.data?.meta[k + 's'] || []}
            onChange={(x) => change(k, x)}
          />
        ))}
      </div>
      <div className="roster-tools">
        <div className="actions">
          <h2 aria-live="polite">{data.data?.meta.total ?? '…'} players</h2>
          {(v.q || v.format || v.role || v.team || page > 1) && (
            <button
              onClick={() => setUrl(params({ sort: v.sort, view: v.view }))}
            >
              <X size={14} />
              Clear filters
            </button>
          )}
        </div>
        <Select
          label="Sort by"
          options={sorts}
          value={sort}
          onChange={(x) => change('sort', x)}
        />
      </div>
      <Load q={data}>
        {(rows, meta) => (
          <div
            className="roster-results"
            aria-busy={data.isPlaceholderData || query !== v.q}
          >
            {!rows.length ? (
              <Empty>
                No players found. Try another name or clear the filters.
              </Empty>
            ) : list ? (
              <div className="panel roster-table">
                <Table
                  headers={[
                    'Player',
                    'Team',
                    'Matches',
                    'Runs',
                    'Highest',
                    'Average',
                    'Strike rate',
                    '4s',
                    '6s',
                    'Wickets',
                    'Economy',
                    'Catches',
                  ]}
                  rows={rows.map((p) => [
                    <Link
                      to={playerLink(p, v.format)}
                      state={{ back }}
                      className="roster-name"
                      style={kitColor(p)}
                    >
                      <Portrait player={p} />
                      <span>
                        <strong>{p.name}</strong>
                        <small>{p.role}</small>
                      </span>
                    </Link>,
                    p.teams.join(', '),
                    ...[
                      'matches',
                      'runs',
                      'highest',
                      'average',
                      'strikeRate',
                      'fours',
                      'sixes',
                      'wickets',
                      'economy',
                      'catches',
                    ].map((k) => p.stats?.[k]),
                  ])}
                />
              </div>
            ) : (
              <div className="roster-grid">
                {rows.map((p) => (
                  <PlayerCard
                    key={p.key}
                    p={p}
                    format={v.format}
                    edit={setEdit}
                    sort={sort}
                    back={back}
                  />
                ))}
              </div>
            )}
            {meta.total > pageSize && (
              <div className="actions roster-page">
                <button
                  disabled={page === 1}
                  onClick={() => change('page', page - 1)}
                >
                  <ChevronLeft size={15} />
                  Previous
                </button>
                <small>
                  Page {page} of {Math.ceil(meta.total / pageSize)}
                </small>
                <button
                  disabled={page * pageSize >= meta.total}
                  onClick={() => change('page', page + 1)}
                >
                  Next
                  <ChevronRight size={15} />
                </button>
              </div>
            )}
          </div>
        )}
      </Load>
      {edit && <PhotoEditor player={edit} close={() => setEdit(null)} />}
    </>
  )
}

function birthDate(value) {
  if (!value) return null
  const today = new Date().toISOString().slice(0, 10)
  const birth = value.slice(0, 10)
  const age =
    Number(today.slice(0, 4)) -
    Number(birth.slice(0, 4)) -
    Number(today.slice(5) < birth.slice(5))
  return age >= 0 ? day(value) + ' (age ' + age + ')' : null
}

function ProfileHeader({ p, format, edit }) {
  const dates = p.history.map((r) => r.date)
  const details = [
    ['Nationality', p.nationality],
    ['Born', birthDate(p.dob)],
    ['Batting style', p.battingStyle],
    ['Bowling style', p.bowlingStyle],
    ['Formats', p.formats.join(' · ')],
    ['First recorded', dates.length && day(dates[0])],
    [
      'Last recorded',
      dates.length > 1 && dates[0] !== dates.at(-1) && day(dates.at(-1)),
    ],
    ['Source', p.source],
  ]
  return (
    <header className="player-banner" style={kitColor(p)}>
      <div className="banner-portrait">
        <Portrait player={p} />
      </div>
      <div className="banner-name">
        <span className="kit-role">{p.role || 'Player profile'}</span>
        <h1>{p.name}</h1>
        <p>{p.teams.join(' · ')}</p>
      </div>
      <div className="actions banner-actions">
        <button onClick={edit}>
          <Camera size={15} />
          {photoLabel(p)}
        </button>
        <Save
          kind="favourites"
          item={{ key: p.key, label: p.name, href: playerLink(p, format) }}
        />
        <Link
          className="btn"
          state={{ player: p.key, name: p.name }}
          to={
            '/compare?' +
            params({ players: p.key, format: format === 'all' ? '' : format })
          }
        >
          <GitCompareArrows size={15} />
          Compare
        </Link>
      </div>
      <dl className="banner-details">
        {details
          .filter(([, value]) => value)
          .map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
      </dl>
    </header>
  )
}

export function Profile() {
  const { key } = useParams()
  const [url, set] = useSearchParams()
  const { state } = useLocation()
  const format = url.get('format') || ''
  const [edit, setEdit] = useState(false)
  const q = useData('/players/' + key + '?' + params({ format }))
  const tabs = ['Overview', 'Statistics', 'Matches', 'Analysis']
  const tab = tabs.find((t) => t.toLowerCase() === url.get('tab')) || tabs[0]
  function change(k, v) {
    set(params({ ...Object.fromEntries(url), [k]: v }), { state })
  }
  return (
    <>
      <Link className="text-link player-back" to={state?.back || '/players'}>
        <ArrowLeft size={15} />
        Player explorer
      </Link>
      <Load q={q}>
        {(p) => (
          <>
            <ProfileHeader
              p={p}
              format={p.selectedFormat}
              edit={() => setEdit(true)}
            />
            <div className="record-nav">
              <div
                className="record-tabs"
                role="group"
                aria-label="Player sections"
              >
                {tabs.map((t) => (
                  <button
                    key={t}
                    aria-pressed={tab === t}
                    onClick={() => change('tab', t.toLowerCase())}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <div className="pills" role="group" aria-label="Format">
                {['all', ...p.formats].map((f) => (
                  <button
                    key={f}
                    className={p.selectedFormat === f ? 'active' : ''}
                    aria-pressed={p.selectedFormat === f}
                    onClick={() => change('format', f)}
                  >
                    {f === 'all' ? 'All formats' : f}
                  </button>
                ))}
              </div>
            </div>
            <PlayerRecords
              key={key + ':' + p.selectedFormat}
              player={p}
              tab={tab}
            />
            <small className="muted">
              Figures cover recorded innings only. Players without a recorded
              contribution may have no figures for a match.
            </small>
            {edit && <PhotoEditor player={p} close={() => setEdit(false)} />}
          </>
        )}
      </Load>
    </>
  )
}
