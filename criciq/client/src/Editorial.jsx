import { useState } from 'react'
import { api, useData, message, cache, useMe } from './api'
import { Section, Select, Load } from './ui'
// JSON editors preserve typed squad lists and scoring restrictions supplied by the operator.
const fields = {
  teams: ['name', 'captain', 'coach', 'url'],
  tournaments: ['name', 'season', 'rules', 'url'],
  rankings: [
    'format',
    'gender',
    'category',
    'date',
    'publisher',
    'url',
    'rows',
  ],
  players: [
    'name',
    'role',
    'nationality',
    'battingStyle',
    'bowlingStyle',
    'dob',
    'teams',
    'formats',
  ],
  fixtures: ['teams', 'format', 'competition', 'date', 'venue'],
  quiz: ['prompt', 'options', 'answer', 'explanation', 'level'],
  standings: ['competition', 'team', 'points', 'played', 'nrr', 'source'],
  pools: ['match', 'budget', 'teamMax', 'minimum', 'players', 'source'],
}
const numeric = new Set([
  'answer',
  'points',
  'played',
  'nrr',
  'budget',
  'teamMax',
])
const structured = new Set([
  'rows',
  'teams',
  'formats',
  'options',
  'minimum',
  'players',
])
const optional = new Set([
  'captain',
  'coach',
  'nationality',
  'battingStyle',
  'bowlingStyle',
  'dob',
  'nrr',
])
export default function Editorial() {
  const [kind, setKind] = useState('players'),
    [edit, setEdit] = useState(null),
    [msg, setMsg] = useState(''),
    [busy, setBusy] = useState(false),
    me = useMe()
  const q = useData('/admin/records/' + kind),
    users = useData(me?.role === 'admin' ? '/admin/users' : null)
  async function submit(e) {
    e.preventDefault()
    const form = e.currentTarget
    setBusy(true)
    try {
      const data = {}
      for (const [k, v] of new FormData(form)) {
        if (v === '') continue
        data[k] = structured.has(k)
          ? JSON.parse(v)
          : numeric.has(k)
            ? Number(v)
            : v
      }
      await api(
        '/admin/records/' + kind + (edit ? '/' + edit._id : ''),
        edit ? 'PUT' : 'POST',
        data,
      )
      form.reset()
      setEdit(null)
      await cache.invalidateQueries()
      setMsg('Record saved')
    } catch (e) {
      setMsg(message(e))
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      {me?.role === 'admin' && (
        <Section title="Data ingestion">
          <form
            className="form"
            onSubmit={async (e) => {
              e.preventDefault()
              setBusy(true)
              try {
                const file = e.currentTarget.elements.historyFile.files[0]
                const id = file.name.replace(/\.json$/i, '')
                const record = JSON.parse(await file.text())
                const r = await api('/admin/import', 'POST', { id, record })
                setMsg('Imported ' + r.data.title)
                await cache.invalidateQueries()
              } catch (e) {
                setMsg(message(e))
              } finally {
                setBusy(false)
              }
            }}
          >
            <label>
              Cricsheet match JSON
              <input type="file" name="historyFile" accept=".json" required />
            </label>
            <button disabled={busy}>Import match</button>
          </form>
          <button
            disabled={busy}
            onClick={async () => {
              try {
                setBusy(true)
                const r = await api('/admin/sync', 'POST')
                setMsg(
                  r.data.skipped
                    ? 'A sync already ran in this interval'
                    : 'Provider sync complete',
                )
                await cache.invalidateQueries()
              } catch (e) {
                setMsg(message(e))
              } finally {
                setBusy(false)
              }
            }}
          >
            Sync live provider
          </button>
          <p role="status">{msg}</p>
        </Section>
      )}
      <Section title="Cricket record management">
        <Select
          label="Record type"
          options={Object.keys(fields)}
          value={kind}
          onChange={(k) => {
            setKind(k)
            setEdit(null)
            setMsg('')
          }}
        />
        <form
          className="form"
          key={kind + (edit ? edit._id : '')}
          onSubmit={submit}
        >
          {fields[kind].map((k) => {
            const v = edit?.[k],
              options =
                k === 'role'
                  ? ['Batter', 'Bowler', 'All-rounder', 'Wicketkeeper']
                  : k === 'level'
                    ? ['Starter', 'Intermediate', 'Advanced']
                    : null
            return (
              <label key={k}>
                {k}
                {structured.has(k) ? ' (JSON)' : ''}
                {options ? (
                  <select name={k} defaultValue={v || options[0]}>
                    {options.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                ) : structured.has(k) ? (
                  <textarea
                    name={k}
                    rows="3"
                    required
                    defaultValue={v ? JSON.stringify(v) : ''}
                    placeholder={
                      k === 'minimum'
                        ? '{"Batter":3,"Bowler":3}'
                        : k === 'players'
                          ? '[{"key":"…","name":"…","team":"…","role":"Batter","credits":9,"estimate":35}]'
                          : '["…", "…"]'
                    }
                  />
                ) : (
                  <input
                    name={k}
                    type={
                      numeric.has(k)
                        ? 'number'
                        : ['date', 'dob'].includes(k)
                          ? 'date'
                          : 'text'
                    }
                    step="any"
                    required={!optional.has(k)}
                    defaultValue={v ?? ''}
                  />
                )}
              </label>
            )
          })}
          <button disabled={busy}>
            {edit ? 'Update record' : 'Create record'}
          </button>
          {edit && (
            <button type="button" onClick={() => setEdit(null)}>
              Cancel edit
            </button>
          )}
        </form>
        <p role="status">{msg}</p>
        <Load q={q}>
          {(rows) =>
            rows.map((r) => (
              <div className="list-link" key={r._id}>
                <span>
                  {r.name || r.title || r.prompt || r.team || r.match}
                </span>
                <div className="actions">
                  <button onClick={() => setEdit(r)}>Edit record</button>
                  {me?.role === 'admin' && (
                    <button
                      onClick={async () => {
                        if (window.confirm('Delete this record?'))
                          try {
                            await api(
                              '/admin/records/' + kind + '/' + r._id,
                              'DELETE',
                            )
                            await cache.invalidateQueries()
                          } catch (e) {
                            setMsg(message(e))
                          }
                      }}
                    >
                      Delete record
                    </button>
                  )}
                </div>
              </div>
            ))
          }
        </Load>
      </Section>
      {me?.role === 'admin' && (
        <Section title="User roles">
          <Load q={users}>
            {(rows) =>
              rows.map((u) => (
                <div className="list-link" key={u._id}>
                  <span>
                    {u.name}
                    <small>{u.email}</small>
                  </span>
                  {u._id === me.id ? (
                    <strong>{u.role}</strong>
                  ) : (
                    <Select
                      label="Role"
                      value={u.role}
                      options={['user', 'editor', 'admin']}
                      onChange={async (role) => {
                        if (
                          window.confirm(
                            'Change this account role to ' + role + '?',
                          )
                        )
                          try {
                            await api('/admin/users/' + u._id, 'PATCH', {
                              role,
                            })
                            await users.refetch()
                          } catch (e) {
                            setMsg(message(e))
                          }
                      }}
                    />
                  )}
                </div>
              ))
            }
          </Load>
        </Section>
      )}
    </>
  )
}
