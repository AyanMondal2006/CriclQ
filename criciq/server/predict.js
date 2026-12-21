import fs from 'node:fs'
import Joi from 'joi'
import { fail, validate } from './http.js'
let model
try {
  model = JSON.parse(
    fs.readFileSync(new URL('../ml-service/ipl-chase.json', import.meta.url)),
  )
} catch {
  /* A missing trained artifact disables predictions. */
}
export const modelInfo = () =>
  model
    ? Object.fromEntries(
        ['version', 'population', 'active', 'source', 'metrics', 'splits'].map(
          (k) => [k, model[k]],
        ),
      )
    : { active: false }
export async function predict(input) {
  if (!model?.active) fail(503, 'Evaluated chase model unavailable')
  const num = (limit) => Joi.number().integer().positive().max(limit).required()
  const s = validate(
    input,
    Joi.object({
      format: Joi.string().valid('IPL').required(),
      target: num(400),
      runsNeeded: num(400),
      ballsRemaining: num(119),
      wicketsRemaining: num(10),
    }).required(),
  )
  const x = [
    s.runsNeeded,
    s.ballsRemaining,
    s.wicketsRemaining,
    (6 * s.runsNeeded) / s.ballsRemaining,
    s.target,
  ]
  if (
    s.runsNeeded > s.target ||
    x.some((n, i) => n < model.bounds[0][i] || n > model.bounds[1][i])
  )
    fail(422, 'Scenario is outside the training range')
  let probability
  if (process.env.ML_SERVICE_URL) {
    let response
    try {
      response = await fetch(
        new URL('/predict/match', process.env.ML_SERVICE_URL),
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(s),
          signal: AbortSignal.timeout(4000),
        },
      )
    } catch {
      fail(503, 'Prediction service unavailable')
    }
    if (!response.ok) fail(503, 'Prediction service unavailable')
    const result = await response.json()
    if (
      result.version !== model.version ||
      !Number.isFinite(result.probability) ||
      result.probability < 0 ||
      result.probability > 1
    )
      fail(503, 'Incompatible model service')
    probability = result.probability
  } else {
    const logit = x.reduce(
      (n, v, i) =>
        n + (model.coefficients[i] * (v - model.means[i])) / model.scales[i],
      model.intercept,
    )
    probability = 1 / (1 + Math.exp(-logit))
  }
  const bin = model.metrics.test.calibration.find(
    (b) => Math.floor(b.mean_estimate * 10) === Math.floor(probability * 10),
  )
  return {
    probability,
    version: model.version,
    calibration: bin || null,
    scope: model.population,
    source: model.source,
  }
}
