/* What a value read from a file has to be, as small checks that build on each
 * other. */

export type Check = (value: unknown) => boolean
export type Checks = Readonly<Record<string, Check>>

export const isNumber: Check = (value) => typeof value === 'number' && Number.isFinite(value)
export const isText: Check = (value) => typeof value === 'string'
export const isTrue: Check = (value) => value === true
export const oneOf =
  (words: readonly string[]): Check =>
  (value) =>
    typeof value === 'string' && words.includes(value)
export const listOf =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.length > 0 && value.every(check)

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/* Whether a value has every field of `required`, and beside those only ones of
 * `optional`. */
export const fits = (value: unknown, required: Checks, optional: Checks = {}): boolean =>
  isRecord(value) &&
  Object.entries(required).every(([key, check]) => check(value[key])) &&
  Object.entries(value).every(
    ([key, field]) => key in required || (key in optional && optional[key]!(field)),
  )
