import { download } from './Chart'
export async function exportScorecard(match, innings, lines) {
  const rows = [
    ['Batting', 'Runs', 'Balls', '4s', '6s'],
    ...lines
      .filter((l) => l.stat.batInnings)
      .map((l) => [
        match.names[l.player] || l.player,
        l.stat.runs,
        l.stat.balls,
        l.stat.fours,
        l.stat.sixes,
      ]),
    [],
    ['Bowling', 'Overs', 'Runs', 'Wkts', ''],
    ...lines
      .filter((l) => l.stat.bowlInnings)
      .map((l) => [
        match.names[l.player] || l.player,
        Math.floor(l.stat.legal / match.ballsPerOver) +
          '.' +
          (l.stat.legal % match.ballsPerOver),
        l.stat.conceded,
        l.stat.wickets,
        '',
      ]),
  ]
  await document.fonts.ready
  const canvas = document.createElement('canvas'),
    width = 840,
    height = 196 + rows.length * 34
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#0b111b'
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = '#45e39a'
  ctx.font = 'bold 24px Inter, sans-serif'
  ctx.fillText('CricIQ', 28, 36)
  ctx.fillStyle = '#f8fafc'
  ctx.font = 'bold 25px Inter, sans-serif'
  ctx.fillText(match.title, 28, 78, width - 56)
  ctx.font = '18px Inter, sans-serif'
  ctx.fillText(
    innings.team +
      ' · ' +
      innings.runs +
      '/' +
      innings.wickets +
      ' · Innings ' +
      innings.innings,
    28,
    110,
    width - 56,
  )
  rows.forEach((row, i) => {
    const y = 149 + i * 34
    ctx.fillStyle = i % 2 ? '#111c2a' : '#152230'
    ctx.fillRect(20, y - 23, width - 40, 32)
    ctx.fillStyle =
      typeof row[1] === 'string' && isNaN(Number(row[1]))
        ? '#45e39a'
        : '#e0e9f2'
    ctx.font = '16px Inter, sans-serif'
    row.forEach((value, j) =>
      ctx.fillText(
        String(value),
        [28, 461, 562, 660, 749][j],
        y,
        j === 0 ? 417 : 82,
      ),
    )
  })
  ctx.fillStyle = '#b5c2ce'
  ctx.font = '14px Inter, sans-serif'
  ctx.fillText(
    match.source + ' · ' + match.date + ' · ' + match.coverage,
    28,
    height - 18,
    width - 56,
  )
  download(
    match.key + '-innings-' + innings.innings + '.png',
    canvas.toDataURL('image/png'),
  )
}
