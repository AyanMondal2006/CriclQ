import { useState } from 'react'
import { useData, api, message, useMe } from './api'
import { PageTitle, Section, Empty, Load, Select } from './ui'
export default function Fantasy() {
  const matches = useData('/matches?limit=100'),
    [key, setKey] = useState('')
  const list = matches.data?.data || [],
    match = key || list.find((m) => m.state === 'upcoming')?.key || list[0]?.key
  const q = useData(match ? '/fantasy/pool/' + match : null),
    me = useMe(),
    saved = useData(me ? '/fantasy/teams' : null)
  return (
    <>
      <PageTitle
        title="Fantasy XI"
        subtitle="Build a match-specific squad within the credit and role limits."
      />
      <Load q={matches}>
        {() =>
          list.length ? (
            <Select
              label="Match"
              value={match}
              options={list.map((m) => [m.key, m.title + ' · ' + m.date])}
              onChange={setKey}
            />
          ) : (
            <Empty />
          )
        }
      </Load>
      {match && (
        <Load q={q}>
          {(pool) => (
            <Builder
              pool={pool}
              key={match}
              saved={saved.data?.data.find((r) => r.key === match)?.data}
              refresh={() => saved.refetch()}
            />
          )}
        </Load>
      )}
    </>
  )
}
function Builder({ pool, saved, refresh }) {
  const [keys, setKeys] = useState([]),
    [cap, setC] = useState(''),
    [vice, setV] = useState(''),
    [msg, set] = useState(''),
    [busy, setBusy] = useState(false)
  const picked = pool.players.filter((p) => keys.includes(p.key)),
    options = picked.map((p) => [p.key, p.name]),
    credits = picked.reduce((s, p) => s + p.credits, 0)
  function load(team) {
    setKeys(team.players)
    setC(team.captain)
    setV(team.vice)
  }
  async function action(save) {
    setBusy(true)
    try {
      if (save) {
        await api('/fantasy/teams', 'POST', {
          match: pool.match,
          players: keys,
          captain: cap,
          vice,
        })
        await refresh()
        set('XI saved')
      } else {
        load(
          (await api('/fantasy/optimize', 'POST', { match: pool.match })).data,
        )
        set('Optimized squad selected')
      }
    } catch (e) {
      set(message(e))
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <Section title="Squad builder">
        <p>
          {keys.length} / 11 selected · {credits} / {pool.budget} credits ·
          Maximum {pool.teamMax} per team
        </p>
        <small>
          {Object.entries(pool.minimum)
            .map(([r, n]) => n + ' ' + r)
            .join(' · ')}{' '}
          minimum
        </small>
        <div className="actions">
          <button onClick={() => action(false)} disabled={busy}>
            Generate Best XI
          </button>
          {saved && <button onClick={() => load(saved)}>Load saved XI</button>}
        </div>
        <div className="cards two">
          {pool.players.map((p) => (
            <label className="check-row" key={p.key}>
              <input
                type="checkbox"
                checked={keys.includes(p.key)}
                onChange={(e) => {
                  setKeys(
                    e.target.checked
                      ? [...keys, p.key]
                      : keys.filter((k) => k !== p.key),
                  )
                  if (p.key === cap) setC('')
                  if (p.key === vice) setV('')
                }}
              />
              <span>
                <strong>{p.name}</strong>
                <small>
                  {p.team} · {p.role}
                </small>
              </span>
              <b>{p.credits}</b>
            </label>
          ))}
        </div>
        <div className="filters">
          <Select
            label="Captain"
            value={cap}
            options={options}
            all="Choose captain"
            onChange={setC}
          />
          <Select
            label="Vice-captain"
            value={vice}
            options={options}
            all="Choose vice-captain"
            onChange={setV}
          />
        </div>
        <button
          className="primary"
          onClick={() => action(true)}
          disabled={busy}
        >
          Save fantasy XI
        </button>
        <p role="status">{msg}</p>
        <small>Selection uses {pool.source.toLowerCase()}.</small>
      </Section>
    </>
  )
}
