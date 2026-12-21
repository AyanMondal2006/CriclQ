import { useState } from 'react'
import { useData, api, message, useDelay } from './api'
import { PageTitle, Section, Load, Empty } from './ui'
export default function Predictions() {
  const q = useData('/ai/models'),
    [r, setR] = useState(null),
    [msg, set] = useState(''),
    [busy, setBusy] = useState(false)
  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setR(null)
    set('')
    const values = Object.fromEntries(
      [...new FormData(e.currentTarget)].map(([k, v]) => [k, Number(v)]),
    )
    try {
      setR(
        (await api('/ai/predict/match', 'POST', { format: 'IPL', ...values }))
          .data,
      )
    } catch (err) {
      set(message(err))
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <PageTitle
        title="Match predictions"
        subtitle="Explore an IPL run chase using a model evaluated on held-out matches."
      />
      <Load q={q}>
        {(m) =>
          m.active ? (
            <>
              <Section title="IPL chase scenario">
                <form className="form" onSubmit={submit}>
                  {[
                    ['target', 'Target', 181, 400],
                    ['runsNeeded', 'Runs required', 72, 400],
                    ['ballsRemaining', 'Legal balls remaining', 48, 119],
                    ['wicketsRemaining', 'Wickets in hand', 7, 10],
                  ].map(([k, label, value, max]) => (
                    <label key={k}>
                      {label}
                      <input
                        type="number"
                        name={k}
                        min={1}
                        max={max}
                        required
                        defaultValue={value}
                      />
                    </label>
                  ))}
                  <button disabled={busy} className="primary">
                    Estimate chase probability
                  </button>
                </form>
                {msg && <p role="alert">{msg}</p>}
                {r && (
                  <div className="notice">
                    <h2>
                      {(r.probability * 100).toFixed(1)}% estimated chance of a
                      successful chase
                    </h2>
                    {r.calibration && (
                      <p>
                        In the corresponding held-out probability band,{' '}
                        {(r.calibration.observed * 100).toFixed(1)}% of
                        match-weighted observations were successful (
                        {r.calibration.states} over-end states).
                      </p>
                    )}
                  </div>
                )}
              </Section>
              <PlayerForecast />
              <Section title="Model coverage">
                <p>
                  {m.population}. Rain-adjusted targets and super overs are
                  excluded.
                </p>
                <p>
                  Training · {m.splits[0].matches} matches. Validation ·{' '}
                  {m.splits[1].matches}. Test · {m.splits[2].matches},{' '}
                  {m.splits[2].from} through {m.splits[2].to}.
                </p>
                <p>
                  Test Brier score · {m.metrics.test.brier.toFixed(3)}. Constant
                  baseline · {m.metrics.test.baseline_brier.toFixed(3)}. Lower
                  scores indicate better probability estimates.
                </p>
                <small>
                  {m.version} · {m.source}
                </small>
              </Section>
            </>
          ) : (
            <Empty>Evaluated match model unavailable.</Empty>
          )
        }
      </Load>
    </>
  )
}

function PlayerForecast() {
  const [search, setSearch] = useState(''),
    [player, select] = useState(''),
    [forecast, setForecast] = useState(null),
    [error, setError] = useState('')
  const players = useData(
    '/players?format=IPL&limit=80&q=' + encodeURIComponent(useDelay(search)),
  )
  const choice = player || players.data?.data[0]?.key
  return (
    <Section title="Next IPL batting innings">
      <p>
        Uses the five most recent IPL batting innings in your imported history.
      </p>
      <Load q={players}>
        {(rows) =>
          rows.length || search ? (
            <>
              <div className="filters">
                <label>
                  Search IPL players
                  <input
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value)
                      select('')
                      setForecast(null)
                    }}
                  />
                </label>
                <label>
                  IPL batter
                  <select
                    aria-label="IPL batter"
                    value={choice || ''}
                    onChange={(e) => {
                      select(e.target.value)
                      setForecast(null)
                      setError('')
                    }}
                  >
                    {rows.map((p) => (
                      <option key={p.key} value={p.key}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  disabled={!choice}
                  onClick={async () => {
                    try {
                      setError('')
                      setForecast(
                        (
                          await api('/ai/predict/player', 'POST', {
                            player: choice,
                            format: 'IPL',
                          })
                        ).data,
                      )
                    } catch (e) {
                      setForecast(null)
                      setError(message(e))
                    }
                  }}
                >
                  Estimate runs
                </button>
              </div>
              {error && <p role="alert">{error}</p>}
              {forecast && (
                <p>
                  {forecast.name} · {forecast.estimate} estimated runs.
                  Historical 80% residual range {forecast.interval.join(' to ')}{' '}
                  runs. Held-out mean absolute error {forecast.mae.toFixed(1)}{' '}
                  runs.
                </p>
              )}
            </>
          ) : (
            <Empty>Import IPL scorecards for player forecasts.</Empty>
          )
        }
      </Load>
    </Section>
  )
}
