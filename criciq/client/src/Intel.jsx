import { lazy, Suspense, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { useData, params, useDelay, shown, api, message } from './api'
import { Section, PageTitle, Empty, Load, Table, Select, Save } from './ui'
import { Metrics, label } from './Cricket'
import Chart, { csv } from './Chart'
const AdvancedChart = lazy(() => import('./AdvancedChart'))
function PlayerPicker({ label: title, value, onChange, fallback }) {
  const { state } = useLocation()
  const [s, set] = useState(''),
    q = useData('/players?' + params({ q: useDelay(s), limit: 60 }))
  const opts = (q.data?.data || []).map((p) => [p.key, p.name])
  if (value && !opts.some((o) => o[0] === value))
    opts.unshift([
      value,
      fallback || (state?.player === value && state.name) || value,
    ])
  return (
    <div className="picker">
      <label>
        Find {title.toLowerCase()}
        <input
          placeholder="Type a player name"
          value={s}
          onChange={(e) => set(e.target.value)}
        />
      </label>
      <Select
        label={title}
        value={value}
        all="Select player"
        onChange={onChange}
        options={opts}
      />
    </div>
  )
}
export function Studio({ compare = false }) {
  const [url, setUrl] = useSearchParams(),
    v = Object.fromEntries(url),
    ids = (v.players || '').split(',').filter(Boolean)
  const info = useData('/players?limit=4'),
    roster = info.data?.data || []
  const selected =
    v.players !== undefined
      ? ids
      : roster.slice(0, compare ? 2 : 1).map((p) => p.key)
  const format = v.format || '',
    query = { ...v, format, players: selected.join(',') }
  const change = (k, x) => setUrl({ ...query, [k]: x })
  const endpoint = compare ? '/compare' : '/analytics/custom'
  const q = useData(
    selected.length >= (compare ? 2 : 1)
      ? endpoint + '?' + params(query)
      : null,
  )
  const metric = v.metric || 'runs',
    type = v.type || 'bar'
  const tableMetrics = [
    'runs',
    'batInnings',
    'average',
    'strikeRate',
    'hundreds',
    'wickets',
    'economy',
    'bowlingAverage',
  ]
  const updatePlayer = (i, key) => {
    const next = [...selected]
    next[i] = key
    setUrl({
      ...query,
      add: '',
      players: [...new Set(next.filter(Boolean))].join(','),
    })
  }
  return (
    <>
      <PageTitle
        title={compare ? 'Compare players' : 'Analytics studio'}
        subtitle="Explore performance across the innings covered by your selection."
      />
      <Section title="Selection">
        <div className="cards two">
          {Array.from(
            {
              length: Math.min(
                4,
                Math.max(
                  compare ? 2 : 1,
                  selected.length + (v.add === '1' ? 1 : 0),
                ),
              ),
            },
            (_, i) => (
              <PlayerPicker
                key={i}
                label={'Player ' + (i + 1)}
                value={selected[i] || ''}
                fallback={
                  q.data?.data?.find((p) => p.key === selected[i])?.name
                }
                onChange={(key) => updatePlayer(i, key)}
              />
            ),
          )}
        </div>
        {selected.length < 4 && (
          <button onClick={() => change('add', '1')}>Add player</button>
        )}
        <div className="filters">
          <Select
            label="Format"
            value={format}
            all="All formats"
            options={info.data?.meta.formats || []}
            onChange={(x) => change('format', x)}
          />
          <Select
            label="Innings window"
            value={v.window || 'last'}
            options={[
              ['last', 'Most recent'],
              ['first', 'First career innings'],
            ]}
            onChange={(x) => change('window', x)}
          />
          <Select
            label="Recent batting innings"
            value={v.recent || ''}
            all="Full sample"
            options={['5', '10', '20']}
            onChange={(x) => change('recent', x)}
          />
          {['competition', 'opposition', 'venue', 'from', 'to'].map((k) => (
            <label key={k}>
              {label(k)}
              <input
                aria-label={label(k)}
                type={['from', 'to'].includes(k) ? 'date' : 'text'}
                value={v[k] || ''}
                onChange={(e) => change(k, e.target.value)}
              />
            </label>
          ))}
        </div>
      </Section>
      {q.isEnabled === false || selected.length < (compare ? 2 : 1) ? (
        <Empty>Select players to start.</Empty>
      ) : (
        <Load q={q}>
          {(rows) => {
            const table = tableMetrics.map((k) => [
              label(k),
              ...rows.map((r) => shown(r.stats?.[k])),
            ])
            const href =
                (compare ? '/compare' : '/analytics') + '?' + params(query),
              title = rows.map((r) => r.name).join(' vs ')
            const progression = rows.map((r) => {
              let total = 0
              return r.history
                .filter((h) => h.batInnings)
                .map((h) => (total += h.runs))
            })
            const curve = Array.from(
              { length: Math.max(0, ...progression.map((p) => p.length)) },
              (_, i) =>
                Object.fromEntries([
                  ['name', i + 1],
                  ...rows.map((r, j) => [r.name, progression[j][i] ?? null]),
                ]),
            )
            return (
              <>
                <div className="actions">
                  <Save
                    kind={compare ? 'comparisons' : 'reports'}
                    item={{ key: href.slice(0, 300), label: title, href }}
                  />
                  <button
                    onClick={() =>
                      csv('criciq-comparison', [
                        ['Metric', ...rows.map((r) => r.name)],
                        ...table,
                      ])
                    }
                  >
                    CSV
                  </button>
                  <button onClick={() => window.print()}>Print / PDF</button>
                </div>
                <Section title="Side by side">
                  <Table
                    headers={['Metric', ...rows.map((r) => r.name)]}
                    rows={table}
                  />
                </Section>
                <div className="filters">
                  <Select
                    label="Chart metric"
                    value={metric}
                    options={tableMetrics.map((k) => [k, label(k)])}
                    onChange={(x) => change('metric', x)}
                  />
                  <Select
                    label="Chart type"
                    value={type}
                    options={['bar', 'line', 'area']}
                    onChange={(x) => change('type', x)}
                  />
                </div>
                <Chart
                  title={label(metric) + ' by player'}
                  type={type}
                  data={rows
                    .filter((r) => r.stats)
                    .map((r) => ({ name: r.name, [metric]: r.stats[metric] }))}
                  series={[metric]}
                />
                <Chart
                  title="Career runs by batting innings"
                  type="line"
                  series={rows.map((r) => r.name)}
                  data={curve}
                />
                <Suspense fallback={<p>Loading charts...</p>}>
                  <AdvancedChart rows={rows} />
                </Suspense>
                <small>
                  Coverage ·{' '}
                  {rows
                    .map(
                      (r) =>
                        r.name + ' (' + (r.stats?.matches || 0) + ' matches)',
                    )
                    .join(' · ')}
                </small>
              </>
            )
          }}
        </Load>
      )}
    </>
  )
}
export function Matchup() {
  const [url, set] = useSearchParams(),
    v = Object.fromEntries(url),
    change = (k, x) => set({ ...v, [k]: x })
  const info = useData('/players?limit=1')
  const q = useData(
    v.batter && v.bowler ? '/analytics/matchup?' + params(v) : null,
  )
  return (
    <>
      <PageTitle
        title="Batter vs bowler"
        subtitle="Head-to-head statistics from recorded deliveries."
      />
      <div className="panel">
        <div className="cards two">
          {['batter', 'bowler'].map((k) => (
            <PlayerPicker
              key={k}
              label={label(k)}
              value={v[k] || ''}
              onChange={(x) => change(k, x)}
            />
          ))}
        </div>
        <Select
          label="Format"
          value={v.format || ''}
          all="All formats"
          options={info.data?.meta.formats || []}
          onChange={(x) => change('format', x)}
        />
      </div>
      {v.batter && v.bowler ? (
        <Load q={q}>
          {(d) => (
            <>
              <Metrics
                obj={d}
                fields={[
                  'balls',
                  'runs',
                  'dismissals',
                  'strikeRate',
                  'fours',
                  'sixes',
                  'dotPct',
                ]}
              />
              {d.smallSample && (
                <p className="notice">
                  Fewer than 30 balls in this matchup. Interpret rates with
                  care.
                </p>
              )}
              <small>{d.venues.join(' · ')}</small>
            </>
          )}
        </Load>
      ) : (
        <Empty>Choose both players to see their matchup.</Empty>
      )}
    </>
  )
}
export function Dna() {
  const [id, set] = useState('')
  return (
    <>
      <PageTitle
        title="Player DNA"
        subtitle="Find statistically similar players in the same role and format."
      />
      <section className="panel">
        <PlayerPicker label="Player" value={id} onChange={set} />
        {id && (
          <Link className="btn primary" to={'/players/' + id}>
            Open DNA and form analysis
          </Link>
        )}
      </section>
    </>
  )
}
export function Analyst({ predict = false }) {
  const [metric, set] = useState('runs'),
    [format, setFormat] = useState(''),
    [answer, setAnswer] = useState(''),
    [busy, setBusy] = useState(false),
    info = useData('/players?limit=1')
  return (
    <>
      <PageTitle
        title={predict ? 'Match predictions' : 'Cricket analyst'}
        subtitle={
          predict
            ? 'Model availability for the current dataset.'
            : 'Ask a statistical question about the covered matches.'
        }
      />
      <Section title={predict ? 'Model status' : 'Leaderboard query'}>
        {predict ? (
          <Empty>
            Predictions are unavailable. No model with published evaluation
            results is active.
          </Empty>
        ) : (
          <>
            <div className="filters">
              <Select
                label="Who leads in"
                value={metric}
                onChange={set}
                options={['runs', 'wickets', 'sixes']}
              />
              <Select
                label="Format"
                value={format}
                onChange={setFormat}
                options={info.data?.meta.formats || []}
                all="All formats"
              />
            </div>
            <button
              className="primary"
              disabled={busy}
              onClick={async () => {
                setBusy(true)
                try {
                  const r = await api('/ai/ask', 'POST', { metric, format })
                  setAnswer(r.data.answer + ' Source: ' + r.data.source)
                } catch (e) {
                  setAnswer(message(e))
                } finally {
                  setBusy(false)
                }
              }}
            >
              Ask analyst
            </button>
            {answer && <p role="status">{answer}</p>}
          </>
        )}
      </Section>
    </>
  )
}
