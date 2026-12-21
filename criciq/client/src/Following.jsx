import { Link } from 'react-router-dom'
import { useData, useMe } from './api'
import { Section, MatchCard } from './ui'
export default function Following({ matches }) {
  const me = useMe(),
    favs = useData(me ? '/users/me/favourites' : null),
    watch = useData(me ? '/users/me/watchlist' : null)
  const favourites = favs.data?.data || [],
    watchlist = watch.data?.data || []
  if (!favourites.length && !watchlist.length) return null
  const followedTeams = new Set(
    favourites
      .filter((r) => r.data.href.startsWith('/teams/'))
      .map((r) => r.key),
  )
  const watched = new Set(watchlist.map((r) => r.key)),
    relevant = matches.filter(
      (m) => watched.has(m.key) || m.teams.some((t) => followedTeams.has(t)),
    )
  return (
    <Section title="Following" to="/favourites">
      <div className="chips">
        {[...favourites, ...watchlist].slice(0, 10).map((r) => (
          <Link key={r._id} to={r.data.href}>
            {r.label}
          </Link>
        ))}
      </div>
      {relevant.length > 0 && (
        <div className="cards">
          {relevant.slice(0, 3).map((m) => (
            <MatchCard m={m} key={m.key} />
          ))}
        </div>
      )}
    </Section>
  )
}
