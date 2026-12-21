import fs from 'node:fs'
import Joi from 'joi'
import { activeLines } from './analytics.js'
import { Player } from './db.js'
import { fail, found, short, validate } from './http.js'
let model
try {
  model = JSON.parse(
    fs.readFileSync(new URL('../ml-service/ipl-player.json', import.meta.url)),
  )
} catch {
  /* Missing artifacts disable this estimator. */
}
export function playerEstimate(rows) {
  if (!model?.active) fail(503, 'Evaluated IPL batter model unavailable')
  const last = rows.filter((r) => r.stat.batInnings).slice(-5)
  if (last.length < 5)
    fail(422, 'Five completed covered IPL batting innings are required')
  const points = last.map((r) => r.stat.runs),
    mean = points.reduce((n, s) => n + s, 0) / 5
  const x = [
    mean,
    points.at(-1),
    last.reduce((n, r) => n + r.stat.balls, 0) / 5,
    Math.sqrt(points.reduce((n, s) => n + (s - mean) ** 2, 0) / 5),
  ]
  const raw = Math.max(
    0,
    x.reduce(
      (n, v, i) =>
        n + ((v - model.means[i]) / model.scales[i]) * model.coefficients[i],
      model.intercept,
    ),
  )
  return {
    estimate: Math.round(raw),
    interval: model.residual80.map((v) => Math.round(Math.max(0, raw + v))),
    version: model.version,
    mae: model.metrics.test.mae,
    sample: 5,
    inputs: last.map((r) => ({
      date: r.date,
      runs: r.stat.runs,
      balls: r.stat.balls,
    })),
    source: model.source,
  }
}
export async function predictPlayer(input) {
  const v = validate(
    input,
    Joi.object({
      player: short.required(),
      format: Joi.string().valid('IPL').required(),
    }),
  )
  const p = await found(Player.findOne({ key: v.player }).lean())
  if (p.source !== 'Cricsheet')
    fail(422, 'Import five IPL batting innings from Cricsheet for this player')
  const rows = await activeLines({ format: 'IPL' }, [p.key])
  return { ...playerEstimate(rows), name: p.name }
}
