/* How a push or a pull carries a unit to its new tile: one step on each of the
 * unit's own turns, which is planned on the turn before. */

import { nearestHex, type Hex } from '@/lib/hex'

export interface Slide {
  from: number
  to: number
  // The tile the unit counts as on after each step.
  path: readonly number[]
  walked: number
  // Whether the next step is planned. Nothing stops one that is.
  planned: boolean
}

interface Sliding {
  tile: number
  slide?: Slide
}

/* The tile at a share of the way between two tiles. A point on the border of two
 * counts to the one further left on the board, or to the one further right between
 * two tiles of one `q` where either is in the row `r` = 0. */
const tileBetween = (from: Hex, to: Hex, share: number): Hex => {
  const at = (nudge: number): Hex =>
    nearestHex(
      from.q + (to.q - from.q) * share + nudge,
      from.r + (to.r - from.r) * share,
      from.s + (to.s - from.s) * share - nudge,
    )
  const [left, right] = [at(-1e-6), at(1e-6)]
  return left.q === right.q && (left.r === 0 || right.r === 0) ? right : left
}

/* The tiles a slide of so many steps leads over. One that gathers units stops them
 * just inside the new tile, so they count as on it only once it is over. */
export const slidePath = (from: Hex, to: Hex, steps: number, gathers = false): Hex[] => {
  const tiles = from.distance(to)
  return Array.from({ length: steps }, (_, i) => {
    const share = (i + 1) / steps
    if (share === 1 || tiles === 0) return to
    if (!gathers) return tileBetween(from, to, share)
    return tileBetween(from, to, Math.min(tiles - 1, Math.ceil(tiles * share - 0.5)) / tiles)
  })
}

export const walkStep = (unit: Sliding): void => {
  const { slide } = unit
  if (!slide?.planned) return
  slide.planned = false
  unit.tile = slide.path[slide.walked]!
  slide.walked += 1
}

export const planStep = ({ slide }: Sliding): void => {
  if (slide && slide.walked < slide.path.length) slide.planned = true
}

/* Ends a slide after the step that is planned. */
export const cutSlide = (slide: Slide): void => {
  slide.path = slide.path.slice(0, slide.walked + (slide.planned ? 1 : 0))
  slide.to = slide.path.at(-1) ?? slide.from
}
