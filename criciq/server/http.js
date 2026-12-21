import Joi from 'joi'
export function fail(status, message) {
  throw Object.assign(Error(message), { status })
}
export const wrap = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next)
export const send = (res, data, meta = {}) => res.json({ data, meta })
export function validate(value, schema) {
  const { value: clean, error } = schema.validate(value, {
    abortEarly: true,
    convert: false,
  })
  if (error) fail(400, error.details[0].message)
  return clean
}
export const short = Joi.string().trim().max(180)
export function page(q, max = 100) {
  const take = Number(q.limit || 24),
    p = Number(q.page || 1)
  if (
    !Number.isInteger(take) ||
    take < 1 ||
    take > max ||
    !Number.isInteger(p) ||
    p < 1 ||
    p > 100000
  )
    fail(400, 'Invalid page or limit')
  return { limit: take, page: p, skip: (p - 1) * take }
}
export const literalRegex = (s) =>
  String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
export async function found(promise, message = 'Record not found') {
  const result = await promise
  if (!result) fail(404, message)
  return result
}
