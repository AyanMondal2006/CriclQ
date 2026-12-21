import { fail } from './http.js'
export function validateSquad(pool, keys, captain, vice) {
  if (!Array.isArray(keys) || keys.length !== 11 || new Set(keys).size !== 11)
    fail(400, 'Select 11 distinct players')
  const players = keys.map((k) => pool.players.find((p) => p.key === k))
  if (players.some((p) => !p)) fail(400, 'Player is outside this match pool')
  if (!keys.includes(captain) || !keys.includes(vice) || captain === vice)
    fail(400, 'Select different captain and vice-captain')
  if (players.reduce((n, p) => n + p.credits, 0) > pool.budget)
    fail(400, 'Credit budget exceeded')
  for (const p of players)
    if (players.filter((x) => x.team === p.team).length > pool.teamMax)
      fail(400, 'Team maximum exceeded')
  for (const [role, min] of Object.entries(pool.minimum))
    if (players.filter((p) => p.role === role).length < min)
      fail(400, 'Select at least ' + min + ' ' + role)
  return players
}
export function optimize(pool) {
  const sorted = [...pool.players]
    .filter((p) => Number.isFinite(p.estimate))
    .sort((a, b) => b.estimate - a.estimate)
  if (sorted.length > 30) fail(422, 'Eligible pool exceeds optimizer limit')
  let best = null,
    score = -1
  const visit = (index, picked, credits, points, counts) => {
    const need = 11 - picked.length
    if (!need) {
      if (
        points <= score ||
        Object.entries(pool.minimum).some(
          ([r, min]) => picked.filter((p) => p.role === r).length < min,
        )
      )
        return
      best = [...picked]
      score = points
      return
    }
    if (
      sorted.length - index < need ||
      points +
        sorted.slice(index, index + need).reduce((n, p) => n + p.estimate, 0) <=
        score
    )
      return
    const p = sorted[index]
    if (
      credits + p.credits <= pool.budget &&
      (counts[p.team] || 0) < pool.teamMax
    ) {
      picked.push(p)
      visit(index + 1, picked, credits + p.credits, points + p.estimate, {
        ...counts,
        [p.team]: (counts[p.team] || 0) + 1,
      })
      picked.pop()
    }
    visit(index + 1, picked, credits, points, counts)
  }
  visit(0, [], 0, 0, {})
  if (!best) fail(422, 'No feasible XI with available projections')
  return {
    players: best.map((p) => p.key),
    captain: best[0].key,
    vice: best[1].key,
  }
}
