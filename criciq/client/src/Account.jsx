import Editorial from './Editorial'
import { useEffect, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { useSearchParams, Link } from 'react-router-dom'
import GoogleButton from './GoogleButton'
import { api, useData, cache, useMe, message } from './api'
import { Load, PageTitle, Section, Empty, Select, Table } from './ui'

function PasswordField({ login }) {
  const [visible, setVisible] = useState(false)
  const action = visible ? 'Hide password' : 'Show password'
  const Icon = visible ? EyeOff : Eye
  return (
    <div className="password-field">
      <label>
        Password
        <input
          name="password"
          type={visible ? 'text' : 'password'}
          autoComplete={login ? 'current-password' : 'new-password'}
          required
          minLength={login ? 1 : 10}
          maxLength={72}
        />
      </label>
      <button
        type="button"
        aria-label={action}
        title={action}
        onClick={() => setVisible((value) => !value)}
      >
        <Icon size={18} aria-hidden="true" />
      </button>
    </div>
  )
}

export function Account() {
  const me = useMe(),
    [query] = useSearchParams(),
    [reset] = useState(() =>
      new URLSearchParams(location.hash.slice(1)).get('reset'),
    ),
    [mode, setMode] = useState(
      reset
        ? 'reset-password'
        : query.get('mode') === 'register'
          ? 'register'
          : 'login',
    ),
    [msg, setMsg] = useState(''),
    [busy, setBusy] = useState(false)
  function enter() {
    const next = query.get('next')
    let destination = new URL('/', location.origin)
    if (next?.startsWith('/') && !next.startsWith('//')) {
      try {
        const url = new URL(next, destination)
        if (url.origin === location.origin) destination = url
      } catch {
        /* Use the dashboard for invalid return URLs. */
      }
    }
    localStorage.setItem('criciq.session', String(Date.now()))
    location.replace(destination.href)
  }
  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setMsg('')
    const body = Object.fromEntries(new FormData(e.currentTarget))
    if (reset && mode === 'reset-password') body.token = reset
    try {
      const r = await api('/auth/' + mode, 'POST', body)
      if (mode === 'forgot-password' || mode === 'reset-password') {
        setMsg(r.data.message)
        setMode('login')
        history.replaceState(null, '', location.pathname)
      } else {
        enter()
      }
    } catch (e) {
      setMsg(message(e))
    } finally {
      setBusy(false)
    }
  }
  if (me)
    return (
      <>
        <PageTitle title="Your profile" subtitle={me.email} />
        <Section title={me.name}>
          <p>Account role · {me.role}</p>
          <div className="actions">
            <Link className="btn" to="/favourites">
              Saved items
            </Link>
            <button
              onClick={async () => {
                try {
                  await api('/auth/logout', 'POST')
                  localStorage.setItem('criciq.session', String(Date.now()))
                  location.replace('/')
                } catch (e) {
                  setMsg(message(e))
                }
              }}
            >
              Sign out
            </button>
          </div>
          {!me.googleConnected && (
            <GoogleButton
              link
              onSuccess={(r) => cache.setQueryData(['/auth/profile'], r)}
            />
          )}
        </Section>
        <p role="status">{msg}</p>
      </>
    )
  return (
    <>
      <PageTitle
        title={
          mode === 'register'
            ? 'Create an account'
            : mode === 'login'
              ? 'Sign in'
              : 'Reset password'
        }
      />
      <form className="panel form" onSubmit={submit} key={mode}>
        {mode === 'register' && (
          <label>
            Name
            <input
              name="name"
              required
              minLength={2}
              maxLength={60}
              autoComplete="name"
            />
          </label>
        )}
        {mode !== 'reset-password' && (
          <label>
            Email
            <input name="email" type="email" autoComplete="email" required />
          </label>
        )}
        {mode !== 'forgot-password' && <PasswordField login={mode === 'login'} />}
        <button className="primary" disabled={busy}>
          {mode === 'register'
            ? 'Create account'
            : mode === 'login'
              ? 'Sign in'
              : mode === 'forgot-password'
                ? 'Send reset email'
                : 'Set password'}
        </button>
        <div className="actions">
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login')
              setMsg('')
            }}
          >
            {mode === 'login' ? 'Create an account' : 'Back to sign in'}
          </button>
          {mode === 'login' && (
            <button type="button" onClick={() => setMode('forgot-password')}>
              Forgot password?
            </button>
          )}
        </div>
      </form>
      {['login', 'register'].includes(mode) && (
        <GoogleButton onSuccess={enter} />
      )}
      <p role="status">{msg}</p>
    </>
  )
}
export function SavedItems() {
  const [kind, set] = useState('favourites'),
    q = useData('/users/me/' + kind),
    [msg, setMsg] = useState('')
  return (
    <>
      <PageTitle title="Saved items" />
      <Select
        label="Collection"
        value={kind}
        onChange={set}
        options={[
          'favourites',
          'watchlist',
          'comparisons',
          'reports',
          'bookmarks',
        ]}
      />
      <Section title="Your collection">
        <Load q={q}>
          {(rows) =>
            rows.length ? (
              rows.map((r) => (
                <div className="list-link" key={r._id}>
                  <Link to={r.data.href}>{r.label}</Link>
                  <button
                    onClick={async () => {
                      try {
                        await api('/users/me/' + kind + '/' + r._id, 'DELETE')
                        q.refetch()
                      } catch (e) {
                        setMsg(message(e))
                      }
                    }}
                  >
                    Remove
                  </button>
                </div>
              ))
            ) : (
              <Empty>No saved items in this collection.</Empty>
            )
          }
        </Load>
      </Section>
      <p>{msg}</p>
    </>
  )
}
export function Notifications() {
  const q = useData('/notifications', { refetchInterval: 20000 }),
    [msg, set] = useState('')
  return (
    <>
      <PageTitle title="Notifications" />
      <Section title="Inbox">
        <Load q={q}>
          {(rows) =>
            rows.length ? (
              rows.map((n) => (
                <div className="list-link" key={n._id}>
                  <Link to={n.href}>{n.message}</Link>
                  {!n.read && (
                    <button
                      onClick={async () => {
                        try {
                          await api('/notifications/' + n._id, 'PATCH')
                          q.refetch()
                        } catch (e) {
                          set(message(e))
                        }
                      }}
                    >
                      Mark read
                    </button>
                  )}
                </div>
              ))
            ) : (
              <Empty>Watch a match to receive status updates.</Empty>
            )
          }
        </Load>
      </Section>
      {msg}
    </>
  )
}
export function Quiz() {
  const q = useData('/quiz'),
    leaderboard = useData('/quiz/leaderboard'),
    daily = useData('/quiz/daily'),
    me = useMe(),
    past = useData(me ? '/quiz/attempts' : null),
    [a, setA] = useState(null),
    [result, setResult] = useState(null),
    [msg, set] = useState(''),
    [left, setLeft] = useState(45),
    [busy, setBusy] = useState(false)
  useEffect(() => {
    if (!a || result) return
    const tick = () =>
      setLeft(Math.max(0, Math.ceil((new Date(a.expires) - Date.now()) / 1000)))
    tick()
    const t = setInterval(tick, 500)
    return () => clearInterval(t)
  }, [a, result])
  async function start(key) {
    setBusy(true)
    try {
      const r = await api('/quiz/attempts', 'POST', { key })
      setA(r.data)
      setResult(null)
      set('')
    } catch (e) {
      set(message(e))
    } finally {
      setBusy(false)
    }
  }
  async function score(answer) {
    setBusy(true)
    try {
      setResult((await api('/quiz/attempts/' + a.id, 'POST', { answer })).data)
      past.refetch()
      leaderboard.refetch()
    } catch (e) {
      set(message(e))
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <PageTitle
        title="Cricket quiz"
        subtitle="Answer a timed cricket question and track your scores."
      />
      {me && !a && daily.data?.data && (
        <Section title="Daily challenge">
          <p>
            {daily.data.data.date} · {daily.data.data.level}
          </p>
          <button onClick={() => start(daily.data.data.key)} disabled={busy}>
            Play daily question
          </button>
        </Section>
      )}
      <Section title={a ? 'Your question' : 'Choose a challenge'}>
        {!me ? (
          <Link className="btn primary" to="/account?next=/quiz">
            Sign in to play
          </Link>
        ) : a ? (
          <>
            <small>{left}s remaining</small>
            <h3>{a.prompt}</h3>
            <div className="chips">
              {a.options.map((o, i) => (
                <button
                  disabled={busy || !!result || !left}
                  onClick={() => score(i)}
                  key={o}
                >
                  {o}
                </button>
              ))}
            </div>
            {!left && !result && (
              <button disabled={busy} onClick={() => score(-1)}>
                Finish expired round
              </button>
            )}
            {result && (
              <>
                <p>
                  {result.score ? 'Correct' : 'Answer: ' + result.answer} ·{' '}
                  {result.explanation}
                </p>
                <button
                  onClick={() => {
                    setA(null)
                    setResult(null)
                  }}
                >
                  Play again
                </button>
              </>
            )}
          </>
        ) : (
          <Load q={q}>
            {(rows) =>
              rows.length ? (
                rows.map((r) => (
                  <div key={r.key} className="list-link">
                    <strong>
                      {r.key} · {r.level}
                    </strong>
                    <button disabled={busy} onClick={() => start(r.key)}>
                      Start round
                    </button>
                  </div>
                ))
              ) : (
                <Empty />
              )
            }
          </Load>
        )}
      </Section>
      {me && (
        <Section title="Score history">
          <Load q={past}>
            {(rows) => (
              <Table
                headers={['Date', 'Score']}
                rows={rows.map((r) => [
                  new Date(r.submitted).toLocaleString(),
                  r.score + '/1',
                ])}
              />
            )}
          </Load>
        </Section>
      )}
      <Section title="Quiz leaderboard">
        <Load q={leaderboard}>
          {(rows) => (
            <Table
              headers={['Player', 'Correct', 'Attempts']}
              rows={rows.map((r) => [r.name, r.correct, r.attempts])}
            />
          )}
        </Load>
      </Section>
      <p>{msg}</p>
    </>
  )
}
export function Admin() {
  const q = useData('/admin'),
    [edit, setEdit] = useState(null),
    [msg, set] = useState(''),
    [busy, setBusy] = useState(false)
  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    try {
      const body = Object.fromEntries(new FormData(e.currentTarget))
      await api(
        '/admin/news' + (edit ? '/' + edit.key : ''),
        edit ? 'PUT' : 'POST',
        body,
      )
      e.target.reset()
      setEdit(null)
      set('Article saved')
      cache.invalidateQueries()
    } catch (e) {
      set(message(e))
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <PageTitle title="Admin console" />
      <Load q={q}>
        {(d) => (
          <>
            <Section title="Service overview">
              <p>
                {d.users} accounts · {d.players} players · {d.matches} matches ·{' '}
                {d.mode} mode
              </p>
              <button
                onClick={async () => {
                  try {
                    await api('/admin/test-notification', 'POST')
                    set('Test notification sent to your inbox')
                  } catch (e) {
                    set(message(e))
                  }
                }}
              >
                Send myself a test notification
              </button>
            </Section>
            <Section title={edit ? 'Edit article' : 'Publish article'}>
              <form className="form" onSubmit={submit} key={edit?.key || 'new'}>
                {[
                  'title',
                  'summary',
                  'category',
                  'publisher',
                  'url',
                  'date',
                ].map((k) => (
                  <label key={k}>
                    {k}
                    <input
                      name={k}
                      required
                      type={
                        k === 'url' ? 'url' : k === 'date' ? 'date' : 'text'
                      }
                      defaultValue={edit?.[k] || ''}
                    />
                  </label>
                ))}
                <button className="primary" disabled={busy}>
                  Save article
                </button>
                {edit && (
                  <button type="button" onClick={() => setEdit(null)}>
                    Cancel
                  </button>
                )}
              </form>
            </Section>
            <div role="status">{msg}</div>
            <Section title="Published articles">
              {d.articles.map((a) => (
                <div className="list-link" key={a.key}>
                  <Link to={'/news/' + a.key}>{a.title}</Link>
                  {a.source === 'Editorial' && (
                    <div className="actions">
                      <button onClick={() => setEdit(a)}>Edit</button>
                      <button
                        onClick={async () => {
                          if (window.confirm('Delete this article?'))
                            try {
                              await api('/admin/news/' + a.key, 'DELETE')
                              cache.invalidateQueries()
                            } catch (e) {
                              set(message(e))
                            }
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </Section>
            <Section title="Ingestion history">
              <Table
                headers={['Job', 'Status', 'Details']}
                rows={d.jobs.map((j) => [j.job, j.status, j.detail])}
              />
            </Section>
            <Editorial />
            <Section title="Audit log">
              <Table
                headers={['Action', 'Record', 'Date']}
                rows={d.audit.map((a) => [
                  a.action,
                  a.record,
                  new Date(a.createdAt).toLocaleString(),
                ])}
              />
            </Section>
          </>
        )}
      </Load>
    </>
  )
}
