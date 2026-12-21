import { formatOvers, shown } from './api'
import { Section } from './ui'
export default function LiveDetails({ match: m }) {
  const score = m.scores.at(-1),
    last = m.commentary[0]
  if (m.state !== 'live' || !score) return null
  const size = m.ballsPerOver || 6,
    need =
      score.target?.runs == null
        ? null
        : Math.max(0, score.target.runs - score.runs)
  const left =
    score.target?.overs == null || score.legal == null
      ? null
      : Math.max(
          0,
          Math.floor(score.target.overs) * size +
            Math.round((score.target.overs % 1) * 10) -
            score.legal,
        )
  const rate = score.legal
    ? Number(((score.runs * size) / score.legal).toFixed(2))
    : null
  const pair = score.partnerships?.at(-1),
    names = (id) => m.names[id] || id
  return (
    <Section title="Live innings">
      <div className="stats-grid">
        {[
          ['Run rate', rate],
          ['Runs required', need],
          ['Balls remaining', left],
          [
            'Required rate',
            left && need != null
              ? Number(((need * size) / left).toFixed(2))
              : null,
          ],
        ].map(([k, v]) => (
          <div key={k}>
            <small>{k}</small>
            <b>{shown(v)}</b>
          </div>
        ))}
      </div>
      {last && (
        <p>
          Last delivery · {names(last.bowler)} to {names(last.batter)} ·{' '}
          {formatOvers(score.legal, size)} overs
        </p>
      )}
      {pair && (
        <p>
          Last recorded partnership ·{' '}
          {pair.pair.split(' & ').map(names).join(' and ')} · {pair.runs} runs
          from {pair.balls} legal balls
        </p>
      )}
    </Section>
  )
}
