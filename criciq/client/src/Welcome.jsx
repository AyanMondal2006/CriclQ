import { useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  motion,
  MotionConfig,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import {
  ArrowUpRight,
  ArrowRight,
  Activity,
  ChartNoAxesCombined,
  ChevronDown,
  UsersRound,
} from 'lucide-react'
import WelcomeShowcase, { EASE, VIEWPORT } from './WelcomeShowcase'
import './welcome.css'

export function welcomeUrl(mode, next = '/') {
  const query = new URLSearchParams({ mode })
  if (next !== '/') query.set('next', next)
  return '/account?' + query
}

export function PublicHeader({
  next = '/',
  showSignIn = true,
  showSections = false,
}) {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  })

  return (
    <header className="welcome-nav">
      <div className="welcome-nav-inner">
        <Link className="brand welcome-brand" to="/" aria-label="CricIQ home">
          <span className="brand-icon" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span>
            Cric<span>IQ</span>
          </span>
        </Link>
        {showSections && (
          <nav className="wl-top-links" aria-label="Page sections">
            <a href="#match-centre">Match centre</a>
            <a href="#intelligence">Analytics</a>
            <a href="#predictions">Predictions</a>
            <a href="#competitions">Rankings</a>
            <a href="#fan-hub">Fantasy &amp; Quiz</a>
          </nav>
        )}
        {showSignIn && (
          <Link className="welcome-signin" to={welcomeUrl('login', next)}>
            Sign in <ArrowUpRight size={16} />
          </Link>
        )}
      </div>
      {showSections && (
        <motion.div
          className="wl-scroll-progress"
          style={{ scaleX }}
          aria-hidden="true"
        />
      )}
    </header>
  )
}

export default function Welcome({ next = '/' }) {
  const heroRef = useRef(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const photoScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.1])
  const photoY = useTransform(scrollYProgress, [0, 1], ['0%', '6%'])

  const registerHref = welcomeUrl('register', next)
  const loginHref = welcomeUrl('login', next)

  const heroStagger = {
    hidden: {},
    show: {
      transition: { staggerChildren: 0.08, delayChildren: 0.04 },
    },
  }
  const heroItem = {
    hidden: { opacity: 0.85, y: 14 },
    show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } },
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="welcome">
        <PublicHeader next={next} showSections />
        <main className="welcome-main">
          <section
            ref={heroRef}
            className="welcome-hero"
            aria-labelledby="welcome-heading"
          >
            <motion.img
              className="welcome-photo"
              src="/ground.jpg"
              alt=""
              fetchPriority="high"
              style={reduced ? undefined : { scale: photoScale, y: photoY }}
            />
            <div className="welcome-hero-inner">
              <motion.div
                className="welcome-copy"
                variants={heroStagger}
                initial={reduced ? false : 'hidden'}
                animate="show"
              >
                <motion.p className="welcome-kicker" variants={heroItem}>
                  Cricket intelligence &amp; analytics
                </motion.p>
                <motion.h1 id="welcome-heading" variants={heroItem}>
                  Every ball.
                  <br />
                  <em>Every insight.</em>
                </motion.h1>
                <motion.p className="welcome-intro" variants={heroItem}>
                  Relive the innings, read the run chase and discover the
                  players behind the score.
                </motion.p>
                <motion.div className="wl-hero-actions" variants={heroItem}>
                  <Link className="join-link" to={registerHref}>
                    Create an account <ArrowRight size={18} />
                  </Link>
                  <a className="wl-explore-link" href="#match-centre">
                    Explore features <ChevronDown size={16} />
                  </a>
                </motion.div>
                <motion.div className="wl-hero-meta" variants={heroItem}>
                  <span>IPL · Test · ODI · T20I</span>
                  <span>·</span>
                  <span>7 Statistical Charts</span>
                  <span>·</span>
                  <span>Calibrated ML Forecasts</span>
                </motion.div>
              </motion.div>
            </div>
          </section>

          <motion.section
            className="welcome-archive"
            aria-labelledby="archive-title"
            initial={reduced ? false : { opacity: 0.92, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <div>
              <p className="welcome-kicker">From the scorebook</p>
              <h2 id="archive-title">McCullum’s opening night</h2>
              <p>Bengaluru · IPL · 18 April 2008</p>
            </div>
            <dl>
              {[
                ['158*', 'Runs'],
                ['73', 'Balls'],
                ['13', 'Sixes'],
              ].map(([value, label]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </motion.section>

          <section className="welcome-features" aria-label="Inside CricIQ">
            {[
              [
                Activity,
                'Match centre',
                'Follow each innings through scorecards, partnerships and wickets.',
                '#match-centre',
              ],
              [
                ChartNoAxesCombined,
                'Player intelligence',
                'Compare careers and see how a player performs across formats.',
                '#intelligence',
              ],
              [
                UsersRound,
                'Fantasy XI',
                'Pick your captain and build an eleven within your credit budget.',
                '#fan-hub',
              ],
            ].map(([Icon, title, desc, href], idx) => (
              <motion.article
                key={title}
                initial={reduced ? false : { opacity: 0.92, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT}
                transition={{ duration: 0.45, delay: idx * 0.06, ease: EASE }}
                whileHover={{ y: -3 }}
              >
                <a className="wl-pillar-link" href={href}>
                  <Icon aria-hidden="true" size={22} />
                  <h2>{title}</h2>
                  <p>{desc}</p>
                </a>
              </motion.article>
            ))}
          </section>

          <WelcomeShowcase registerHref={registerHref} loginHref={loginHref} />
        </main>
      </div>
    </MotionConfig>
  )
}

export function AccountFrame({ children }) {
  return (
    <div className="welcome access">
      <PublicHeader showSignIn={false} />
      <main className="access-main">
        <div className="access-art" aria-hidden="true">
          <span>
            Every ball.
            <br />
            <em>Every insight.</em>
          </span>
        </div>
        <div className="access-form">{children}</div>
      </main>
    </div>
  )
}
