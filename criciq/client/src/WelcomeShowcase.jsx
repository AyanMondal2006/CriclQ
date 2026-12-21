import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Activity,
  ArrowRight,
  BarChart3,
  Bell,
  BrainCircuit,
  Check,
  ChartNoAxesCombined,
  Clock,
  Compass,
  Database,
  Download,
  FileSpreadsheet,
  Fingerprint,
  GitCompareArrows,
  Globe,
  Medal,
  Moon,
  Newspaper,
  Radio,
  Search,
  Shield,
  Sparkles,
  Sun,
  Swords,
  Trophy,
  UsersRound,
  Zap,
} from 'lucide-react'

export const EASE = [0.22, 1, 0.36, 1]

export const VIEWPORT = { once: true, amount: 'some' }

/**
 * Shared editorial section header with smooth scroll-in reveal.
 */
function SectionHeader({ kicker, title, accent, lead, id }) {
  return (
    <motion.div
      className="wl-section-head"
      initial={{ opacity: 0.92, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration: 0.5, ease: EASE }}
    >
      <p className="welcome-kicker">{kicker}</p>
      <h2 id={id}>
        {title} {accent && <em>{accent}</em>}
      </h2>
      {lead && <p className="wl-lead">{lead}</p>}
    </motion.div>
  )
}

/* -------------------------------------------------------------------------- */
/* 1. Match Centre & Live Telemetry                                           */
/* -------------------------------------------------------------------------- */

const MATCH_TABS = ['Scorecard', 'Commentary', 'Analysis', 'Export']

const DELIVERIES = [
  { over: '19.6', text: 'P Kumar to BB McCullum · 6 runs · Long-on loft', badge: '6', tone: 'six' },
  { over: '19.4', text: 'P Kumar to BB McCullum · 4 runs · Square cut', badge: '4', tone: 'four' },
  { over: '18.2', text: 'JH Kallis to DJ Hussey · Caught at deep midwicket', badge: 'W', tone: 'wicket' },
  { over: '17.5', text: 'Z Khan to BB McCullum · 1 run · Quick single', badge: '1', tone: 'run' },
]

const SPARK_POINTS = '8,86 38,76 68,69 98,58 128,48 158,41 188,28 218,19 248,10'

function MatchCentreShowcase() {
  const [tab, setTab] = useState('Scorecard')

  return (
    <section
      id="match-centre"
      className="wl-section"
      aria-labelledby="match-centre-heading"
    >
      <div className="wl-container wl-split">
        <motion.div
          className="wl-split-copy"
          initial={{ opacity: 0.92, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT}
          transition={{ duration: 0.55, ease: EASE }}
        >
          <p className="welcome-kicker">01 · Match centre &amp; fixtures</p>
          <h2 id="match-centre-heading">
            Live rooms, full <em>scorecards</em> &amp; over replay.
          </h2>
          <p className="wl-lead">
            Follow live action, upcoming fixtures and completed scorecards
            across IPL, Test, ODI and T20I—including four-innings Tests,
            declared innings and Super Overs.
          </p>
          <ul className="wl-checklist">
            <li>
              <Radio size={16} aria-hidden="true" />
              <span>
                <strong>Socket.IO live sync</strong> with automatic polling
                fallback when connections drop
              </span>
            </li>
            <li>
              <Activity size={16} aria-hidden="true" />
              <span>
                <strong>Live innings telemetry</strong> for run rate, required
                runs, balls left &amp; active partnerships
              </span>
            </li>
            <li>
              <FileSpreadsheet size={16} aria-hidden="true" />
              <span>
                <strong>One-click exports</strong> for high-res Scorecard PNGs
                and UTF-8 CSV tables
              </span>
            </li>
          </ul>
        </motion.div>

        <motion.div
          className="wl-stage"
          initial={{ opacity: 0.92, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT}
          transition={{ duration: 0.58, delay: 0.06, ease: EASE }}
        >
          <div className="wl-card wl-match-preview">
            <div className="wl-preview-top">
              <span className="wl-live-pill">
                <span className="wl-pulse" aria-hidden="true" />
                Live Room · IPL
              </span>
              <span className="wl-meta-text">20.0 ov · Bengaluru</span>
            </div>

            <div className="wl-scoreboard">
              <div className="wl-team-line">
                <div className="wl-team-id">
                  <span className="wl-monogram">KKR</span>
                  <div>
                    <strong>Kolkata Knight Riders</strong>
                    <small>1st innings · BB McCullum 158* (73)</small>
                  </div>
                </div>
                <span className="wl-score-val">
                  222/3 <small>(20.0)</small>
                </span>
              </div>
              <div className="wl-team-line dim">
                <div className="wl-team-id">
                  <span className="wl-monogram alt">RCB</span>
                  <div>
                    <strong>Royal Challengers</strong>
                    <small>Target 223 · 15.1 ov</small>
                  </div>
                </div>
                <span className="wl-score-val">
                  82/10 <small>(15.1)</small>
                </span>
              </div>
            </div>

            <div className="wl-tabs" role="tablist" aria-label="Match centre preview views">
              {MATCH_TABS.map((t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={tab === t}
                  className={'wl-tab' + (tab === t ? ' active' : '')}
                  onClick={() => setTab(t)}
                >
                  {tab === t && (
                    <motion.span
                      layoutId="matchTabIndicator"
                      className="wl-tab-bg"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                  <span className="wl-tab-label">{t}</span>
                </button>
              ))}
            </div>

            <div className="wl-tab-body">
              <AnimatePresence mode="wait">
                {tab === 'Scorecard' && (
                  <motion.div
                    key="Scorecard"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22, ease: EASE }}
                    className="wl-mini-table"
                  >
                    <div className="wl-tr head">
                      <span>Batter</span>
                      <span>R</span>
                      <span>B</span>
                      <span>4s/6s</span>
                    </div>
                    {[
                      ['BB McCullum*', '158', '73', '10 / 13'],
                      ['RT Ponting', '20', '20', '1 / 1'],
                      ['DJ Hussey', '12', '12', '1 / 0'],
                      ['Mohammad Hafeez*', '5', '3', '1 / 0'],
                    ].map(([name, r, b, bound]) => (
                      <div className="wl-tr" key={name}>
                        <strong>{name}</strong>
                        <span>{r}</span>
                        <span>{b}</span>
                        <span className="wl-lime-num">{bound}</span>
                      </div>
                    ))}
                  </motion.div>
                )}

                {tab === 'Commentary' && (
                  <motion.div
                    key="Commentary"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22, ease: EASE }}
                    className="wl-deliveries"
                  >
                    {DELIVERIES.map((d) => (
                      <div className="wl-ball-row" key={d.over}>
                        <span className={'wl-ball-badge ' + d.tone}>{d.badge}</span>
                        <div>
                          <strong>Over {d.over}</strong>
                          <small>{d.text}</small>
                        </div>
                      </div>
                    ))}
                  </motion.div>
                )}

                {tab === 'Analysis' && (
                  <motion.div
                    key="Analysis"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22, ease: EASE }}
                    className="wl-analysis-box"
                  >
                    <div className="wl-analysis-kpis">
                      <div>
                        <small>Run rate</small>
                        <b>11.10</b>
                      </div>
                      <div>
                        <small>Top partnership</small>
                        <b>67 (38)</b>
                      </div>
                      <div>
                        <small>Boundary runs</small>
                        <b>142</b>
                      </div>
                    </div>
                    <svg
                      className="wl-spark"
                      viewBox="0 0 256 96"
                      aria-label="Innings run progression chart"
                    >
                      <defs>
                        <linearGradient id="wlArea" x1="0" x2="0" y1="0" y2="1">
                          <stop offset="0%" stopColor="#a9f27b" stopOpacity="0.32" />
                          <stop offset="100%" stopColor="#a9f27b" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <line x1="8" y1="30" x2="248" y2="30" stroke="#284035" strokeDasharray="3 4" />
                      <line x1="8" y1="62" x2="248" y2="62" stroke="#284035" strokeDasharray="3 4" />
                      <polygon
                        points={`8,92 ${SPARK_POINTS} 248,92`}
                        fill="url(#wlArea)"
                      />
                      <motion.polyline
                        fill="none"
                        stroke="#a9f27b"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={SPARK_POINTS}
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.85, ease: EASE }}
                      />
                    </svg>
                  </motion.div>
                )}

                {tab === 'Export' && (
                  <motion.div
                    key="Export"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22, ease: EASE }}
                    className="wl-export-box"
                  >
                    <div className="wl-export-row">
                      <div>
                        <strong>Scorecard PNG</strong>
                        <small>Dark high-DPI summary card ready to share</small>
                      </div>
                      <span className="wl-chip-lime">
                        <Download size={14} /> 840px PNG
                      </span>
                    </div>
                    <div className="wl-export-row">
                      <div>
                        <strong>Batting &amp; Comparison CSV</strong>
                        <small>Formula-safe spreadsheet export with UTF-8 BOM</small>
                      </div>
                      <span className="wl-chip-lime">
                        <FileSpreadsheet size={14} /> .CSV
                      </span>
                    </div>
                    <div className="wl-export-row">
                      <div>
                        <strong>Print-ready PDF</strong>
                        <small>Clean layout hiding navigation chrome</small>
                      </div>
                      <span className="wl-chip-lime">Print CSS</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* 2. Analytics Studio, 7 Visualizations, Player DNA & Matchups               */
/* -------------------------------------------------------------------------- */

const CHART_MODES = [
  { key: 'radar', label: 'Percentile Radar' },
  { key: 'bars', label: 'Scoring Distribution' },
  { key: 'heatmap', label: 'Opposition Matrix' },
]

function IntelligenceShowcase() {
  const [chartMode, setChartMode] = useState('radar')

  return (
    <section
      id="intelligence"
      className="wl-section wl-section-tinted"
      aria-labelledby="intelligence-heading"
    >
      <div className="wl-container">
        <SectionHeader
          id="intelligence-heading"
          kicker="02 · Player intelligence & analytics studio"
          title="Compare careers, map"
          accent="Player DNA"
          lead="Explore every delivery through multi-player comparison, format splits, head-to-head matchups and seven ECharts statistical visualizations."
        />

        <div className="wl-bento">
          {/* Interactive Chart Showcase */}
          <motion.article
            className="wl-card wl-bento-wide"
            initial={{ opacity: 0.92, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <div className="wl-bento-head">
              <div>
                <span className="wl-icon-badge">
                  <ChartNoAxesCombined size={18} />
                </span>
                <h3>Analytics Studio &amp; 4-Player Compare</h3>
                <p>
                  Filter by format, first/recent window, opposition, venue and
                  dates—with Recharts progressions and 7 ECharts plots.
                </p>
              </div>
              <div className="wl-pill-switch" role="tablist" aria-label="Chart showcase modes">
                {CHART_MODES.map((m) => (
                  <button
                    key={m.key}
                    type="button"
                    role="tab"
                    aria-selected={chartMode === m.key}
                    className={'wl-pill-btn' + (chartMode === m.key ? ' active' : '')}
                    onClick={() => setChartMode(m.key)}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="wl-chart-stage">
              <AnimatePresence mode="wait">
                {chartMode === 'radar' && (
                  <motion.div
                    key="radar"
                    className="wl-radar-wrap"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.28, ease: EASE }}
                  >
                    <svg viewBox="0 0 280 175" className="wl-radar-svg" aria-label="Format percentile radar preview">
                      {[1, 0.72, 0.44].map((r) => (
                        <polygon
                          key={r}
                          points={`140,${88 - 64 * r} ${140 + 64 * r},88 140,${88 + 64 * r} ${140 - 64 * r},88`}
                          fill="none"
                          stroke="#2b4538"
                          strokeWidth="1"
                        />
                      ))}
                      <line x1="140" y1="24" x2="140" y2="152" stroke="#2b4538" />
                      <line x1="76" y1="88" x2="204" y2="88" stroke="#2b4538" />
                      <motion.polygon
                        points="140,31 198,88 140,137 89,88"
                        fill="rgba(169, 242, 123, 0.2)"
                        stroke="#a9f27b"
                        strokeWidth="2"
                        initial={{ scale: 0.65, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.45, ease: EASE }}
                        style={{ transformOrigin: '140px 88px' }}
                      />
                      <motion.polygon
                        points="140,45 177,88 140,126 103,88"
                        fill="rgba(244, 242, 223, 0.1)"
                        stroke="#f4f2df"
                        strokeWidth="1.5"
                        strokeDasharray="3 3"
                        initial={{ scale: 0.65, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.5, delay: 0.08, ease: EASE }}
                        style={{ transformOrigin: '140px 88px' }}
                      />
                      <text x="140" y="14" textAnchor="middle" fill="#b6c8b9" fontSize="9.5">Average</text>
                      <text x="212" y="91" textAnchor="start" fill="#b6c8b9" fontSize="9.5">Strike rate</text>
                      <text x="140" y="168" textAnchor="middle" fill="#b6c8b9" fontSize="9.5">Boundary %</text>
                      <text x="68" y="91" textAnchor="end" fill="#b6c8b9" fontSize="9.5">Non-dot %</text>
                    </svg>
                    <div className="wl-radar-legend">
                      <p className="wl-mini-kicker">All 7 ECharts views</p>
                      <div className="wl-tag-cloud">
                        {[
                          'Scoring distribution',
                          'Innings histogram',
                          'Opposition heatmap',
                          'Innings scatter',
                          'Score box plot',
                          'Rolling average',
                          'Percentile radar',
                        ].map((item) => (
                          <span key={item} className="wl-tag">
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {chartMode === 'bars' && (
                  <motion.div
                    key="bars"
                    className="wl-bars-wrap"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.28, ease: EASE }}
                  >
                    {[
                      ['0–9 runs', 22],
                      ['10–24 runs', 44],
                      ['25–49 runs', 68],
                      ['50–74 runs', 52],
                      ['75–99 runs', 26],
                      ['100+ runs', 18],
                    ].map(([label, pct], i) => (
                      <div className="wl-hist-row" key={label}>
                        <span>{label}</span>
                        <div className="wl-hist-track">
                          <motion.div
                            className="wl-hist-fill"
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ duration: 0.45, delay: i * 0.05, ease: EASE }}
                          />
                        </div>
                        <b>{pct}%</b>
                      </div>
                    ))}
                  </motion.div>
                )}

                {chartMode === 'heatmap' && (
                  <motion.div
                    key="heatmap"
                    className="wl-heat-wrap"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.28, ease: EASE }}
                  >
                    <div className="wl-heat-grid">
                      {['vs CSK', 'vs MI', 'vs RCB', 'vs SRH', 'vs RR', 'vs DC', 'vs KKR', 'vs PBKS'].map(
                        (op, idx) => {
                          const score = [482, 396, 514, 342, 418, 289, 445, 367][idx]
                          const opacity = 0.14 + (score / 550) * 0.34
                          return (
                            <motion.div
                              key={op}
                              className="wl-heat-cell"
                              style={{ background: `rgba(169, 242, 123, ${opacity})` }}
                              initial={{ opacity: 0, scale: 0.92 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ duration: 0.25, delay: idx * 0.03 }}
                            >
                              <small>{op}</small>
                              <b>{score}</b>
                            </motion.div>
                          )
                        },
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.article>

          {/* Player Explorer & DNA */}
          <motion.article
            className="wl-card wl-bento-card"
            initial={{ opacity: 0.92, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.5, delay: 0.06, ease: EASE }}
          >
            <span className="wl-icon-badge">
              <Fingerprint size={18} />
            </span>
            <h3>Player DNA &amp; Form Index</h3>
            <p>
              Search players by role, team or format. Inspect Batting Form Index,
              Year/Venue/Opposition splits and role-matched Euclidean peers.
            </p>
            <div className="wl-dna-list">
              {[
                ['Form index (last 5)', '88.4'],
                ['Role peer match', '0.31 dist'],
                ['Splits tracked', '4 dimensions'],
              ].map(([k, v]) => (
                <div className="wl-stat-row" key={k}>
                  <span>{k}</span>
                  <strong className="wl-lime-num">{v}</strong>
                </div>
              ))}
            </div>
          </motion.article>

          {/* Batter vs Bowler */}
          <motion.article
            className="wl-card wl-bento-card"
            initial={{ opacity: 0.92, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.5, delay: 0.1, ease: EASE }}
          >
            <span className="wl-icon-badge">
              <Swords size={18} />
            </span>
            <h3>Batter vs Bowler Matchups</h3>
            <p>
              Head-to-head delivery breakdowns showing runs, balls, dismissals,
              strike rate, boundaries, dot % and small-sample alerts.
            </p>
            <div className="wl-matchup-pill">
              <span>48 Balls</span>
              <span>·</span>
              <span>74 Runs</span>
              <span>·</span>
              <span>2 Outs</span>
              <span>·</span>
              <span className="wl-lime-num">SR 154.2</span>
            </div>
          </motion.article>

          {/* Career Explorer & Formats */}
          <motion.article
            className="wl-card wl-bento-card"
            initial={{ opacity: 0.92, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.5, delay: 0.14, ease: EASE }}
          >
            <span className="wl-icon-badge">
              <GitCompareArrows size={18} />
            </span>
            <h3>Save &amp; Share Comparisons</h3>
            <p>
              Every player profile, filter state and 4-way comparison lives in a
              shareable URL—save reports straight to your account.
            </p>
            <div className="wl-tag-cloud">
              {['IPL', 'Test', 'ODI', 'T20I', 'CSV', 'PNG', 'PDF'].map((t) => (
                <span className="wl-tag" key={t}>
                  {t}
                </span>
              ))}
            </div>
          </motion.article>
        </div>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* 3. IPL Chase Model, Player Forecast & Statistical Analyst                  */
/* -------------------------------------------------------------------------- */

const CHASE_SCENARIOS = [
  {
    id: 'steady',
    label: 'Ahead of rate',
    desc: 'Target 181 · 42 needed off 36 balls · 7 wkts',
    prob: 84.6,
    reqRate: '7.00',
    band: '83.2%',
  },
  {
    id: 'balanced',
    label: 'Tight chase',
    desc: 'Target 181 · 72 needed off 48 balls · 7 wkts',
    prob: 56.4,
    reqRate: '9.00',
    band: '55.1%',
  },
  {
    id: 'death',
    label: 'Death-over test',
    desc: 'Target 196 · 34 needed off 12 balls · 3 wkts',
    prob: 14.8,
    reqRate: '17.00',
    band: '16.0%',
  },
]

function PredictionsShowcase() {
  const [scenario, setScenario] = useState(CHASE_SCENARIOS[1])
  const radius = 56
  const circumference = Math.PI * radius
  const dashOffset = circumference * (1 - scenario.prob / 100)

  return (
    <section
      id="predictions"
      className="wl-section"
      aria-labelledby="predictions-heading"
    >
      <div className="wl-container wl-split">
        <motion.div
          className="wl-stage"
          initial={{ opacity: 0.92, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT}
          transition={{ duration: 0.55, ease: EASE }}
        >
          <div className="wl-card wl-predict-preview">
            <div className="wl-preview-top">
              <span className="wl-chip-lime">
                <Sparkles size={13} /> Evaluated IPL Models
              </span>
              <span className="wl-meta-text">Brier 0.121 · Held-out test</span>
            </div>

            <div className="wl-scenario-tabs" role="tablist" aria-label="IPL chase scenarios">
              {CHASE_SCENARIOS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={scenario.id === s.id}
                  className={'wl-pill-btn' + (scenario.id === s.id ? ' active' : '')}
                  onClick={() => setScenario(s)}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <div className="wl-gauge-box">
              <svg viewBox="0 0 150 92" className="wl-gauge-svg" aria-hidden="true">
                <path
                  d="M 19 78 A 56 56 0 0 1 131 78"
                  fill="none"
                  stroke="#243c31"
                  strokeWidth="10"
                  strokeLinecap="round"
                />
                <motion.path
                  d="M 19 78 A 56 56 0 0 1 131 78"
                  fill="none"
                  stroke="#a9f27b"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  animate={{ strokeDashoffset: dashOffset }}
                  transition={{ duration: 0.6, ease: EASE }}
                />
              </svg>
              <div className="wl-gauge-readout">
                <motion.strong
                  key={scenario.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  {scenario.prob.toFixed(1)}%
                </motion.strong>
                <span>Estimated chase win chance</span>
              </div>
            </div>

            <p className="wl-scenario-desc">{scenario.desc}</p>

            <div className="wl-analysis-kpis">
              <div>
                <small>Required rate</small>
                <b>{scenario.reqRate} rpo</b>
              </div>
              <div>
                <small>Calibration band</small>
                <b>{scenario.band}</b>
              </div>
              <div>
                <small>Test split</small>
                <b>164 chases</b>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          className="wl-split-copy"
          initial={{ opacity: 0.92, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT}
          transition={{ duration: 0.55, delay: 0.06, ease: EASE }}
        >
          <p className="welcome-kicker">03 · Predictions &amp; cricket analyst</p>
          <h2 id="predictions-heading">
            Calibrated forecasts, never <em>black-box</em> guesses.
          </h2>
          <p className="wl-lead">
            Every predictive screen publishes its training window, evaluation
            metrics and residual error alongside live inference.
          </p>
          <div className="wl-feature-mini-list">
            <div className="wl-mini-item">
              <Sparkles size={18} aria-hidden="true" />
              <div>
                <strong>IPL Chase Probability</strong>
                <p>
                  Logistic model evaluated on 853 training, 168 validation and
                  164 held-out IPL chases (0.121 Brier vs 0.246 baseline).
                </p>
              </div>
            </div>
            <div className="wl-mini-item">
              <BarChart3 size={18} aria-hidden="true" />
              <div>
                <strong>Next IPL Innings Forecast</strong>
                <p>
                  Ridge regression across each batter&apos;s last 5 IPL innings
                  with an empirical 80% residual interval (17.21 MAE).
                </p>
              </div>
            </div>
            <div className="wl-mini-item">
              <BrainCircuit size={18} aria-hidden="true" />
              <div>
                <strong>Statistical Cricket Analyst</strong>
                <p>
                  Query stored delivery records for format leaders in runs,
                  wickets and sixes with cited source totals.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* 4. Teams, Tournaments & Performance Rankings                               */
/* -------------------------------------------------------------------------- */

function CompetitionsShowcase() {
  const pillars = [
    {
      Icon: Shield,
      kicker: 'Teams',
      title: 'Team records & comparison',
      desc: 'Track wins, losses, draws, ties, highest/lowest totals, recent form streaks, squad rosters and side-by-side team splits.',
      meta: 'Head-to-head · Squads',
    },
    {
      Icon: Trophy,
      kicker: 'Tournaments',
      title: 'Standings & NRR tables',
      desc: 'Browse competition seasons, tournament rules, fixtures, completed results and points tables with Net Run Rate.',
      meta: 'Points · NRR · Fixtures',
    },
    {
      Icon: Medal,
      kicker: 'Rankings & archive',
      title: 'Leaderboards & ICC snapshots',
      desc: 'Delivery-computed runs, wickets, fours and sixes paired with sourced Men & Women snapshots across Test, ODI and T20I.',
      meta: 'Batting · Bowling · Teams',
    },
  ]

  return (
    <section
      id="competitions"
      className="wl-section wl-section-tinted"
      aria-labelledby="competitions-heading"
    >
      <div className="wl-container">
        <SectionHeader
          id="competitions-heading"
          kicker="04 · Teams, tournaments & rankings"
          title="Every season, standing and"
          accent="leaderboard."
        />

        <div className="wl-three-grid">
          {pillars.map(({ Icon, kicker, title, desc, meta }, idx) => (
            <motion.article
              key={title}
              className="wl-card wl-pillar-card"
              initial={{ opacity: 0.92, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT}
              transition={{ duration: 0.48, delay: idx * 0.06, ease: EASE }}
              whileHover={{ y: -4 }}
            >
              <div className="wl-pillar-top">
                <span className="wl-icon-badge">
                  <Icon size={18} />
                </span>
                <span className="wl-mini-kicker">{kicker}</span>
              </div>
              <h3>{title}</h3>
              <p>{desc}</p>
              <div className="wl-pillar-foot">
                <span>{meta}</span>
                <Compass size={15} aria-hidden="true" />
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* 5. Fan Experience: Fantasy XI Optimizer, Quiz, News & Real-Time Alerts     */
/* -------------------------------------------------------------------------- */

const SQUAD_PRESETS = {
  manual: {
    credits: 86.5,
    count: 9,
    captain: 'Choose C',
    vice: 'Choose VC',
    note: 'Pick 11 within 100 credits & max 7 per team',
    roles: [
      ['Batters', '3 / 3 min', true],
      ['Bowlers', '3 / 3 min', true],
      ['All-rounders', '2 / 1 min', true],
      ['Keepers', '1 / 1 min', true],
    ],
  },
  optimized: {
    credits: 98.5,
    count: 11,
    captain: 'BB McCullum (2×)',
    vice: 'JH Kallis (1.5×)',
    note: 'Optimized valid XI locked within credit & team rules',
    roles: [
      ['Batters', '4 / 3 min', true],
      ['Bowlers', '4 / 3 min', true],
      ['All-rounders', '2 / 1 min', true],
      ['Keepers', '1 / 1 min', true],
    ],
  },
}

function FanExperienceShowcase() {
  const [optimized, setOptimized] = useState(true)
  const squad = optimized ? SQUAD_PRESETS.optimized : SQUAD_PRESETS.manual

  return (
    <section
      id="fan-hub"
      className="wl-section"
      aria-labelledby="fan-hub-heading"
    >
      <div className="wl-container">
        <SectionHeader
          id="fan-hub-heading"
          kicker="05 · Fan experience"
          title="Build your XI, beat the"
          accent="clock"
          lead="Draft constraint-checked Fantasy squads, test your trivia in timed quizzes, follow teams and receive instant match alerts."
        />

        <div className="wl-fan-grid">
          {/* Fantasy XI Interactive Card */}
          <motion.article
            className="wl-card wl-fan-fantasy"
            initial={{ opacity: 0.92, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <div className="wl-bento-head">
              <div>
                <span className="wl-icon-badge">
                  <UsersRound size={18} />
                </span>
                <h3>Fantasy XI &amp; Best-XI Optimizer</h3>
                <p>
                  Build match-specific squads with credit budgets, role minimums,
                  team caps, Captain/Vice multipliers and one-click optimization.
                </p>
              </div>
              <button
                type="button"
                className="wl-optimize-btn"
                onClick={() => setOptimized((v) => !v)}
              >
                <Zap size={15} />
                {optimized ? 'Reset draft' : 'Generate Best XI'}
              </button>
            </div>

            <div className="wl-fantasy-meter">
              <div>
                <small>Squad size</small>
                <strong>{squad.count} / 11</strong>
              </div>
              <div>
                <small>Credits used</small>
                <strong className="wl-lime-num">{squad.credits} / 100</strong>
              </div>
              <div>
                <small>Captain</small>
                <strong>{squad.captain}</strong>
              </div>
              <div>
                <small>Vice-captain</small>
                <strong>{squad.vice}</strong>
              </div>
            </div>

            <div className="wl-role-bars">
              {squad.roles.map(([role, label]) => (
                <div className="wl-role-chip" key={role}>
                  <Check size={13} aria-hidden="true" />
                  <span>{role}</span>
                  <small>{label}</small>
                </div>
              ))}
            </div>
            <p className="wl-muted-note">{squad.note}</p>
          </motion.article>

          {/* Quiz, News, Watchlist & Notifications */}
          <div className="wl-fan-stack">
            {[
              {
                Icon: Clock,
                title: 'Timed Cricket Quiz & Daily Challenge',
                desc: '45-second timed rounds across Starter, Intermediate and Advanced tiers with instant explanations, score history and leaderboard.',
                pill: '45s Timer · Daily Challenge',
              },
              {
                Icon: Newspaper,
                title: 'Searchable News Desk',
                desc: 'Filter editorial stories and Guardian cricket reporting by category or keyword and bookmark key reads.',
                pill: 'Editorial · Guardian Feed',
              },
              {
                Icon: Bell,
                title: 'Watchlist & Live Socket Notifications',
                desc: 'Save favourite players, teams and reports, watch matches and get boundary, wicket and status alerts in real time.',
                pill: 'Watchlist · Saved Reports',
              },
            ].map(({ Icon, title, desc, pill }, i) => (
              <motion.article
                key={title}
                className="wl-card wl-stack-card"
                initial={{ opacity: 0.92, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT}
                transition={{ duration: 0.45, delay: i * 0.06, ease: EASE }}
                whileHover={{ y: -2 }}
              >
                <div className="wl-stack-icon">
                  <Icon size={18} />
                </div>
                <div>
                  <div className="wl-stack-top">
                    <h3>{title}</h3>
                    <span className="wl-tag">{pill}</span>
                  </div>
                  <p>{desc}</p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* 6. Workspace Craft: Search, 4 Languages, Themes, Auth & Editorial Console  */
/* -------------------------------------------------------------------------- */

const LANG_SAMPLES = [
  {
    code: 'en',
    label: 'English',
    items: ['Dashboard', 'Match centre', 'Analytics studio', 'Fantasy XI'],
  },
  {
    code: 'hi',
    label: 'हिन्दी',
    items: ['मुख्य पृष्ठ', 'लाइव स्कोर', 'विश्लेषण स्टूडियो', 'फंतासी लीग'],
  },
  {
    code: 'bn',
    label: 'বাংলা',
    items: ['হোম', 'লাইভ স্কোর', 'বিশ্লেষণ স্টুডিও', 'ফ্যান্টাসি লীগ'],
  },
  {
    code: 'ta',
    label: 'தமிழ்',
    items: ['முகப்பு', 'நேரடி ஸ்கோர்', 'பகுப்பாய்வு மையம்', 'ஃபேண்டஸி லீக்'],
  },
]

function WorkspaceCraftShowcase() {
  const [lang, setLang] = useState(LANG_SAMPLES[0])

  return (
    <section
      id="workspace"
      className="wl-section wl-section-tinted"
      aria-labelledby="workspace-heading"
    >
      <div className="wl-container">
        <SectionHeader
          id="workspace-heading"
          kicker="06 · Workspace craft & operations"
          title="Built for fans, analysts &"
          accent="editorial teams."
        />

        <div className="wl-craft-grid">
          <motion.article
            className="wl-card wl-craft-lang"
            initial={{ opacity: 0.92, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.48, ease: EASE }}
          >
            <div className="wl-bento-head">
              <div>
                <span className="wl-icon-badge">
                  <Globe size={18} />
                </span>
                <h3>4 Navigation Languages</h3>
                <p>
                  Switch workspace navigation seamlessly across English, Hindi,
                  Bengali and Tamil.
                </p>
              </div>
            </div>
            <div className="wl-lang-pills" role="tablist" aria-label="Workspace language preview">
              {LANG_SAMPLES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  role="tab"
                  aria-selected={lang.code === l.code}
                  className={'wl-pill-btn' + (lang.code === l.code ? ' active' : '')}
                  onClick={() => setLang(l)}
                >
                  {l.label}
                </button>
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={lang.code}
                className="wl-lang-preview"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
                {lang.items.map((item) => (
                  <span key={item} className="wl-lang-chip">
                    {item}
                  </span>
                ))}
              </motion.div>
            </AnimatePresence>
          </motion.article>

          <motion.article
            className="wl-card"
            initial={{ opacity: 0.92, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.48, delay: 0.06, ease: EASE }}
          >
            <span className="wl-icon-badge">
              <Search size={18} />
            </span>
            <h3>Ctrl + K Fuzzy Search</h3>
            <p>
              Jump directly to any player, team, match or article using instant
              Fuse.js autocomplete from anywhere in the shell.
            </p>
            <div className="wl-kbd-bar">
              <span>Search players, teams, matches…</span>
              <kbd>Ctrl K</kbd>
            </div>
          </motion.article>

          <motion.article
            className="wl-card"
            initial={{ opacity: 0.92, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.48, delay: 0.12, ease: EASE }}
          >
            <span className="wl-icon-badge">
              <Database size={18} />
            </span>
            <h3>Editorial &amp; Admin Console</h3>
            <p>
              Role-gated tools for Cricsheet JSON imports, provider sync,
              articles, rankings, fixtures, standings, quiz &amp; audit logs.
            </p>
            <div className="wl-tag-cloud">
              <span className="wl-tag">
                <Sun size={12} /> / <Moon size={12} /> Dark &amp; Light
              </span>
              <span className="wl-tag">Google Sign-In</span>
              <span className="wl-tag">ODC-By History</span>
            </div>
          </motion.article>
        </div>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/* 7. Closing Call-to-Action & Footer                                         */
/* -------------------------------------------------------------------------- */

function ClosingBand({ registerHref, loginHref }) {
  return (
    <section className="wl-closing" aria-labelledby="closing-heading">
      <div className="wl-container">
        <motion.div
          className="wl-closing-card"
          initial={{ opacity: 0.92, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT}
          transition={{ duration: 0.55, ease: EASE }}
        >
          <div className="wl-closing-copy">
            <p className="welcome-kicker">Step inside CricIQ</p>
            <h2 id="closing-heading">
              Open the dashboard. Read every <em>inning.</em>
            </h2>
            <p>
              Create your account to unlock live match rooms, 4-player
              comparisons, IPL chase models, Fantasy XI optimization and saved
              analytics.
            </p>
          </div>
          <div className="wl-closing-actions">
            <Link className="join-link" to={registerHref}>
              Start exploring CricIQ <ArrowRight size={18} />
            </Link>
            <Link className="wl-ghost-link" to={loginHref}>
              Sign in to workspace
            </Link>
          </div>
        </motion.div>

        <footer className="wl-footer">
          <div className="wl-footer-brand">
            <strong>
              Cric<span>IQ</span>
            </strong>
            <span>Every Ball. Every Insight.</span>
          </div>
          <nav className="wl-footer-links" aria-label="Landing sections">
            <a href="#match-centre">Match centre</a>
            <a href="#intelligence">Analytics</a>
            <a href="#predictions">Predictions</a>
            <a href="#competitions">Rankings</a>
            <a href="#fan-hub">Fantasy &amp; Quiz</a>
            <a href="#workspace">Workspace</a>
          </nav>
          <small>
            Historical archives: Cricsheet (ODC-By 1.0) · Live feed support:
            CricketData
          </small>
        </footer>
      </div>
    </section>
  )
}

export default function WelcomeShowcase({ registerHref, loginHref }) {
  return (
    <>
      <MatchCentreShowcase />
      <IntelligenceShowcase />
      <PredictionsShowcase />
      <CompetitionsShowcase />
      <FanExperienceShowcase />
      <WorkspaceCraftShowcase />
      <ClosingBand registerHref={registerHref} loginHref={loginHref} />
    </>
  )
}
