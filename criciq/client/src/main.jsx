import { io } from 'socket.io-client'
import React, { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  Link,
  useLocation,
  useNavigate,
  Navigate,
} from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import {
  LayoutDashboard,
  Radio,
  CalendarDays,
  Users,
  Shield,
  Trophy,
  ChartNoAxesCombined,
  GitCompareArrows,
  Swords,
  Fingerprint,
  Sparkles,
  BrainCircuit,
  Medal,
  BookOpen,
  Newspaper,
  Bookmark,
  Bell,
  Settings,
  Menu,
  X,
  Search,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  Moon,
  ChevronRight,
  Database,
} from 'lucide-react'
import { useData, useMe, cache, api, message, useDelay } from './api'
import { Load, PageTitle, Section, Select } from './ui'
import { LanguageProvider, useLanguage } from './Language'
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-600.css'
import '@fontsource/plus-jakarta-sans/latin-700.css'
import './style.css'
import Welcome, { AccountFrame } from './Welcome'
import AccountAvatar from './AccountAvatar'
const part = (fn, name) => lazy(() => fn().then((m) => ({ default: m[name] })))
const cricket = () => import('./Cricket'),
  players = () => import('./Players'),
  intel = () => import('./Intel'),
  account = () => import('./Account')
const NewsDesk = lazy(() => import('./NewsDesk'))
const Predictions = lazy(() => import('./Predictions'))
const Home = lazy(() => import('./Home')),
  Players = part(players, 'Players'),
  Profile = part(players, 'Profile'),
  Matches = part(cricket, 'Matches'),
  Match = part(cricket, 'MatchDetail'),
  Directory = part(cricket, 'Directory'),
  Rankings = part(cricket, 'Rankings'),
  Studio = part(intel, 'Studio'),
  Matchup = part(intel, 'Matchup'),
  Dna = part(intel, 'Dna'),
  Analyst = part(intel, 'Analyst'),
  Account = part(account, 'Account'),
  Saved = part(account, 'SavedItems'),
  Quiz = part(account, 'Quiz'),
  Admin = part(account, 'Admin'),
  Notifications = part(account, 'Notifications'),
  Fantasy = lazy(() => import('./Fantasy'))
const groups = [
  [
    'Cricket',
    [
      ['/', 'Dashboard', LayoutDashboard, 'home'],
      ['/matches', 'Match centre', Radio, 'liveScores'],
      ['/fixtures', 'Fixtures', CalendarDays, 'upcomingMatches'],
      ['/players', 'Players', Users, 'players'],
      ['/teams', 'Teams', Shield, 'teams'],
      ['/tournaments', 'Tournaments', Trophy, 'series'],
      ['/rankings', 'Rankings', Medal, 'rankings'],
    ],
  ],
  [
    'Intelligence',
    [
      ['/analytics', 'Analytics studio', ChartNoAxesCombined],
      ['/compare', 'Compare players', GitCompareArrows, 'compare'],
      ['/matchup', 'Batter vs bowler', Swords],
      ['/dna', 'Player DNA', Fingerprint],
      ['/predictions', 'Predictions', Sparkles],
      ['/analyst', 'Cricket analyst', BrainCircuit],
    ],
  ],
  [
    'Fan experience',
    [
      ['/fantasy', 'Fantasy XI', Trophy, 'fantasy'],
      ['/quiz', 'Cricket quiz', BookOpen, 'quiz'],
      ['/news', 'News desk', Newspaper, 'news'],
      ['/favourites', 'Saved items', Bookmark],
      ['/notifications', 'Notifications', Bell],
    ],
  ],
]
const extra = {
  hi: [
    'क्रिकेट',
    'इंटेलिजेंस',
    'प्रशंसक',
    'विश्लेषण स्टूडियो',
    'बल्लेबाज बनाम गेंदबाज',
    'खिलाड़ी डीएनए',
    'पूर्वानुमान',
    'क्रिकेट विश्लेषक',
    'सहेजी गई सामग्री',
    'सूचनाएँ',
    'सेटिंग्स',
  ],
  bn: [
    'ক্রিকেট',
    'বিশ্লেষণ',
    'সমর্থক',
    'বিশ্লেষণ স্টুডিও',
    'ব্যাটার বনাম বোলার',
    'খেলোয়াড়ের ডিএনএ',
    'পূর্বাভাস',
    'ক্রিকেট বিশ্লেষক',
    'সংরক্ষিত',
    'বিজ্ঞপ্তি',
    'সেটিংস',
  ],
  ta: [
    'கிரிக்கெட்',
    'பகுப்பாய்வு',
    'ரசிகர்',
    'பகுப்பாய்வு மையம்',
    'பேட்டர் vs பந்துவீச்சாளர்',
    'வீரர் டிஎன்ஏ',
    'கணிப்புகள்',
    'கிரிக்கெட் ஆய்வாளர்',
    'சேமித்தவை',
    'அறிவிப்புகள்',
    'அமைப்புகள்',
  ],
}
const words = [
  'Cricket',
  'Intelligence',
  'Fan experience',
  'Analytics studio',
  'Batter vs bowler',
  'Player DNA',
  'Predictions',
  'Cricket analyst',
  'Saved items',
  'Notifications',
  'Settings',
]
function GlobalSearch({ onClose }) {
  const [q, set] = useState(''),
    term = useDelay(q),
    result = useData(
      term.trim() ? '/search/autocomplete?q=' + encodeURIComponent(term) : null,
    )
  const dialog = useRef(null)
  useEffect(() => {
    dialog.current.showModal()
  }, [])
  return (
    <dialog
      ref={dialog}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === dialog.current) onClose()
      }}
    >
      <div className="section-title">
        <h2>Search CricIQ</h2>
        <button aria-label="Close search" onClick={onClose}>
          <X size={18} />
        </button>
      </div>
      <input
        autoFocus
        type="search"
        placeholder="Players, teams, matches or news"
        value={q}
        onChange={(e) => set(e.target.value)}
      />
      {term.trim() && (
        <Load q={result}>
          {(hits) =>
            hits.length ? (
              hits.map((h) => (
                <Link
                  key={h.href}
                  className="list-link"
                  to={h.href}
                  onClick={onClose}
                >
                  <strong>{h.title}</strong>
                  <small>{h.type}</small>
                </Link>
              ))
            ) : (
              <p>No results.</p>
            )
          }
        </Load>
      )}
    </dialog>
  )
}
function SettingsPage({ theme, setTheme }) {
  const { lang, setLang } = useLanguage(),
    me = useMe(),
    [msg, set] = useState('')
  async function change(k, v) {
    if (k === 'theme') setTheme(v)
    if (k === 'language') setLang(v)
    if (me) {
      try {
        await api('/users/me/preferences', 'PUT', { [k]: v })
        cache.invalidateQueries({ queryKey: ['/auth/profile'] })
        set('Preference saved')
      } catch (e) {
        set(message(e))
      }
    }
  }
  return (
    <>
      <PageTitle title="Settings" />
      <Section title="Appearance and notifications">
        <div className="filters">
          <Select
            label="Theme"
            value={theme}
            options={['dark', 'light']}
            onChange={(v) => change('theme', v)}
          />
          <Select
            label="Navigation language"
            value={lang}
            options={Object.entries({
              en: 'English',
              hi: 'हिन्दी',
              bn: 'বাংলা',
              ta: 'தமிழ்',
            })}
            onChange={(v) => change('language', v)}
          />
          {me && (
            <Select
              label="Watched match notifications"
              value={me.preferences.matchUpdates === false ? 'off' : 'on'}
              options={['on', 'off']}
              onChange={(v) => change('matchUpdates', v === 'on')}
            />
          )}
          {me &&
            ['boundaries', 'wickets', 'status'].map((k) => (
              <Select
                key={k}
                label={k + ' alerts'}
                value={me.preferences[k] === false ? 'off' : 'on'}
                options={['on', 'off']}
                onChange={(v) => change(k, v === 'on')}
              />
            ))}
        </div>
        <p role="status">{msg}</p>
      </Section>
    </>
  )
}
function Shell({ me }) {
  const [collapsed, setCollapsed] = useState(false),
    [mobile, setMobile] = useState(false),
    [search, setSearch] = useState(false),
    [theme, setTheme] = useState(
      () => localStorage.getItem('criciq.theme') || 'dark',
    )
  const { lang, setLang, t } = useLanguage(),
    loc = useLocation(),
    nav = useNavigate(),
    status = useData('/status'),
    drawer = useRef(null),
    opener = useRef(null),
    profileId = useRef(null)
  useEffect(() => {
    if (!me?.id) return
    const socket = io()
    socket.on('notification', () =>
      cache.invalidateQueries({ queryKey: ['/notifications'] }),
    )
    return () => socket.disconnect()
  }, [me?.id])
  useEffect(() => {
    if (me && profileId.current !== me.id) {
      profileId.current = me.id
      if (me.preferences.theme) setTheme(me.preferences.theme)
      if (me.preferences.language) setLang(me.preferences.language)
    }
  }, [me, setLang])
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('criciq.theme', theme)
  }, [theme])
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])
  useEffect(() => {
    window.scrollTo(0, 0)
    setMobile(false)
    setSearch(false)
  }, [loc.pathname, loc.search])
  useEffect(() => {
    const key = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        setSearch((v) => !v)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  useEffect(() => {
    if (!mobile) return
    drawer.current.showModal()
    const el = drawer.current,
      watch = () => {
        if (window.innerWidth > 900) setMobile(false)
      }
    window.addEventListener('resize', watch)
    return () => {
      el.close()
      opener.current?.focus()
      window.removeEventListener('resize', watch)
    }
  }, [mobile])
  const tr = (word, key) =>
    lang === 'en'
      ? word
      : key
        ? t(key)
        : extra[lang]?.[words.indexOf(word)] || word
  const pathname = loc.pathname,
    active = groups
      .flatMap((g) => g[1])
      .find(([to]) => (to === '/' ? pathname === '/' : pathname.startsWith(to)))
  const sidebar = (compact = false) => (
    <>
      <Link className="brand" to="/" aria-label="CricIQ dashboard">
        <span className="brand-icon">
          <i />
          <i />
          <i />
        </span>
        {!compact && (
          <span>
            Cric<span>IQ</span>
          </span>
        )}
      </Link>
      <nav>
        {groups.map(([title, items]) => (
          <div className="nav-group" key={title}>
            {!compact && <h2>{tr(title)}</h2>}
            {items.map(([to, name, Icon, key]) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                title={tr(name, key)}
                aria-label={tr(name, key)}
              >
                <Icon size={17} />
                {!compact && tr(name, key)}
              </NavLink>
            ))}
          </div>
        ))}
        <div className="nav-group">
          <NavLink to="/settings" title="Settings">
            <Settings size={17} />
            {!compact && tr('Settings')}
          </NavLink>
          {['admin', 'editor'].includes(me?.role) && (
            <NavLink to="/admin" title="Admin console">
              <Database size={17} />
              {!compact && t('admin')}
            </NavLink>
          )}
        </div>
      </nav>
      <div className="side-foot">
        {!compact && 'Every Ball. Every Insight.'}
      </div>
    </>
  )
  return (
    <div className={'layout ' + (collapsed ? 'collapsed' : '')}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <aside className="desktop-side">{sidebar(collapsed)}</aside>
      {mobile && (
        <dialog
          ref={drawer}
          className="mobile-side"
          onCancel={() => setMobile(false)}
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobile(false)
          }}
        >
          <button
            className="drawer-close"
            aria-label="Close navigation"
            onClick={() => setMobile(false)}
          >
            <X size={20} />
          </button>
          {sidebar()}
        </dialog>
      )}
      <div className="workspace">
        <header className="topbar">
          <button
            className="icon desktop-toggle"
            onClick={() => setCollapsed(!collapsed)}
            aria-label="Toggle sidebar"
          >
            {collapsed ? (
              <PanelLeftOpen size={19} />
            ) : (
              <PanelLeftClose size={19} />
            )}
          </button>
          <button
            ref={opener}
            className="icon mobile-toggle"
            aria-label="Open navigation"
            onClick={() => setMobile(true)}
          >
            <Menu size={21} />
          </button>
          <div className="crumb">
            Workspace <ChevronRight size={13} />{' '}
            <strong>{active ? tr(active[1], active[3]) : 'CricIQ'}</strong>
          </div>
          <button onClick={() => setSearch(true)} className="search-trigger">
            <Search size={16} />
            <span>Search CricIQ</span>
            <kbd>Ctrl K</kbd>
          </button>
          <button
            className="icon"
            aria-label="Switch theme"
            onClick={() => {
              const v = theme === 'dark' ? 'light' : 'dark'
              setTheme(v)
              if (me)
                api('/users/me/preferences', 'PUT', { theme: v }).catch(
                  () => {},
                )
            }}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <Link className="icon" aria-label="Notifications" to="/notifications">
            <Bell size={18} />
          </Link>
          <button
            className="profile-icon"
            aria-label="Account"
            title={me.name || me.email}
            onClick={() => nav('/account')}
          >
            <AccountAvatar user={me} key={me.id} />
          </button>
        </header>
        {search && <GlobalSearch onClose={() => setSearch(false)} />}
        <main id="main">
          <Suspense
            fallback={<div className="skeleton">Loading workspace…</div>}
          >
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/players" element={<Players />} />
              <Route path="/players/:key" element={<Profile />} />
              <Route path="/matches" element={<Matches />} />
              <Route path="/fixtures" element={<Matches fixtures />} />
              <Route path="/matches/:key" element={<Match key={pathname} />} />
              <Route
                path="/live-scores"
                element={<Navigate to="/matches" replace />}
              />
              {['teams', 'tournaments', 'news'].flatMap((kind) =>
                ['', '/:key'].map((s) => (
                  <Route
                    key={kind + s}
                    path={'/' + kind + s}
                    element={
                      kind === 'news' && !s ? (
                        <NewsDesk />
                      ) : (
                        <Directory kind={kind} />
                      )
                    }
                  />
                )),
              )}
              <Route path="/rankings" element={<Rankings />} />
              <Route path="/compare" element={<Studio compare />} />
              <Route path="/analytics" element={<Studio />} />
              <Route
                path="/data-lab"
                element={<Navigate to="/analytics" replace />}
              />
              <Route path="/matchup" element={<Matchup />} />
              <Route path="/dna" element={<Dna />} />
              <Route path="/predictions" element={<Predictions />} />
              <Route path="/analyst" element={<Analyst />} />
              <Route path="/account" element={<Account />} />
              <Route
                path="/settings"
                element={<SettingsPage theme={theme} setTheme={setTheme} />}
              />
              <Route path="/fantasy" element={<Fantasy />} />
              <Route path="/quiz" element={<Quiz />} />
              <Route path="/favourites" element={<Saved />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/admin" element={<Admin />} />
              <Route
                path="*"
                element={
                  <Section title="Page not found">
                    <Link to="/">Return to dashboard</Link>
                  </Section>
                }
              />
            </Routes>
          </Suspense>
          <footer>
            <span>CricIQ · Every Ball. Every Insight.</span>
            <small>
              {status.data?.data.mode === 'demo'
                ? 'Demo · Synthetic cricket data'
                : status.data
                  ? 'Historical data: Cricsheet (ODC-By) · Live feed: CricketData'
                  : 'Data service unavailable'}
            </small>
          </footer>
        </main>
      </div>
    </div>
  )
}
function Entry() {
  const loc = useLocation()
  const session = useData('/auth/profile', {
    retry: false,
    refetchOnWindowFocus: 'always',
  })
  useEffect(() => {
    const sync = (e) => {
      if (e.key === 'criciq.session') window.location.reload()
    }
    const restore = (e) => {
      if (e.persisted) window.location.reload()
    }
    window.addEventListener('storage', sync)
    window.addEventListener('pageshow', restore)
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener('pageshow', restore)
    }
  }, [])
  if (session.isPending)
    return (
      <div className="skeleton" role="status">
        Opening CricIQ…
      </div>
    )
  if (session.data?.data) return <Shell me={session.data.data} />
  if (loc.pathname.replace(/\/$/, '') === '/account')
    return (
      <AccountFrame>
        <Suspense fallback={<p>Loading account…</p>}>
          <Account key={loc.search} />
        </Suspense>
      </AccountFrame>
    )
  return <Welcome next={loc.pathname + loc.search + loc.hash} />
}
createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={cache}>
      <BrowserRouter>
        <LanguageProvider>
          <Entry />
        </LanguageProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>,
)
