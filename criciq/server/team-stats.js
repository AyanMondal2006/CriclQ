export function teamStats(team, matches) {
  const outcomes = { won: 0, lost: 0, tied: 0, drawn: 0, other: 0 },
    formats = {},
    venues = {},
    opposition = {},
    form = [],
    totals = []
  for (const m of matches) {
    if (m.state !== 'recent') continue
    const opponent = m.teams.find((t) => t !== team),
      winner = m.teams.find((t) => m.result?.startsWith(t + ' won'))
    const outcome = winner
      ? winner === team
        ? 'won'
        : 'lost'
      : /tie/i.test(m.result)
        ? 'tied'
        : /draw/i.test(m.result)
          ? 'drawn'
          : 'other'
    outcomes[outcome]++
    form.push(outcome)
    for (const [bucket, key] of [
      [formats, m.format],
      [venues, m.venue],
      [opposition, opponent],
    ]) {
      if (!key) continue
      if (!Object.hasOwn(bucket, key))
        Object.defineProperty(bucket, key, {
          value: { matches: 0, won: 0, lost: 0 },
          enumerable: true,
        })
      bucket[key].matches++
      if (outcome === 'won' || outcome === 'lost') bucket[key][outcome]++
    }
    for (const s of m.scores || [])
      if (
        !s.superOver &&
        (s.team === team || s.team?.startsWith(team + ' Inning'))
      )
        totals.push(s.runs)
  }
  return {
    outcomes,
    form: form.slice(0, 5),
    formats,
    venues,
    opposition,
    highest: totals.length ? Math.max(...totals) : null,
    lowest: totals.length ? Math.min(...totals) : null,
    sample: form.length,
  }
}
