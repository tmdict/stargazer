/* How a push from before the battle and the first turns fit together. The first
 * turns come halfway through the slide. */

import type { Hex } from '@/lib/hex'

/* Whether a unit that slides to `to` is off its own tile by the first turns. For
 * neighbours the halfway point is their border, which counts to the tile further
 * left on the board, or to the one further right between two tiles of one `q`
 * where either is in the row `r` = 0. */
export const isOffTile = (from: Hex, to: Hex): boolean => {
  if (from.distance(to) > 1) return true
  const goesRight = 2 * (to.q - from.q) + (to.r - from.r) > 0
  const countsRight = from.q === to.q && (from.r === 0 || to.r === 0)
  return goesRight === countsRight
}

/* The slide a push from before the battle sends a unit on. A half is set first and
 * walked afterwards. */
export interface Slide {
  from: number
  to: number
  // Whether it counts as on the new tile once the first half is walked.
  offHalfway: boolean
  // The half that is set and not walked yet.
  half?: 1 | 2
  walked: 0 | 1 | 2
}

interface Sliding {
  tile: number
  slide?: Slide
}

export const walkHalf = (unit: Sliding): void => {
  const { slide } = unit
  if (!slide?.half) return
  slide.walked = slide.half
  slide.half = undefined
  if (slide.walked === 2 || slide.offHalfway) unit.tile = slide.to
}

export const setSecondHalf = ({ slide }: Sliding): void => {
  if (slide?.walked === 1) slide.half = 2
}

// Whether a protection still keeps the unit on its own tile.
export const canStop = ({ slide }: Sliding): boolean =>
  slide !== undefined && !slide.offHalfway && slide.half !== 2 && slide.walked < 2
