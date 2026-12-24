/* The grid's order as evidence for a card's levels. Inside a group the screen lists
 * heroes from the highest paragon level down, then the heroes below S+ from the
 * highest tier down, and a group ends on a row it leaves short. A card in doubt
 * between cards sure of their levels lies between those levels, and takes one when
 * only one is left or when its frame match and crest settle it within them
 * (levelBetween). Each card is placed by the
 * cards read sure on their own, not by those this places. A group that fills its last
 * row runs on into the next unseen, so a card in doubt beside that break can take the
 * other group's levels. */

import { atLevel, levelBetween } from '../../card/frames'
import { tierStars } from '../../card/levels'
import type { CrestReading, HeroReading, RefinementReading, TierReading } from '../../card/types'
import type { RosterSlot } from './types'

// A card's own reading, before its family and its crest settle its levels.
export interface CardEvidence {
  stars: RefinementReading
  // The frame match's best score at each paragon level (index = level).
  levels: readonly number[]
  // Null where the crest does not show, as on a card the header covers.
  crest: CrestReading | null
  // What its plate shows, were it below S+.
  tier: TierReading
}

// The tiers below S+, as paragon levels: Common to Supreme.
const LOWEST = -12
const BELOW = -1

type Bounds = readonly [lo: number, hi: number]

// The levels a card can be, by what it is sure of: its level, or that it is below S+.
const boundsOf = ({ frame, cell }: RosterSlot): Bounds | null => {
  if (!frame || !cell) return null
  if (cell.paragon.sure) return [cell.paragon.level, cell.paragon.level]
  return frame.family === 'below' && frame.sure ? [LOWEST, BELOW] : null
}

// The grid's read cards by group, in reading order.
const groupsOf = (slots: readonly RosterSlot[]): number[][] => {
  const groups: number[][] = []
  let row: number | null = null
  let short = true
  slots.forEach((slot, i) => {
    if (slot.hands) return
    if (slot.row !== row) {
      if (short) groups.push([])
      short = false
      row = slot.row
    }
    if (slot.kind === 'empty') short = true
    if (slot.cell) groups.at(-1)!.push(i)
  })
  return groups
}

// A sure card above one before it means a group break went unseen or a level was
// misread, so its group gets no help from the order.
const ordered = (bounds: readonly (Bounds | null)[]): boolean => {
  let hi = Infinity
  for (const b of bounds) {
    if (!b) continue
    if (b[0] > hi) return false
    hi = Math.min(hi, b[1])
  }
  return true
}

// A card's levels between lo and hi, when they settle them. Below S+ a card takes the
// one tier left, in doubt when its plate or its stars surely show another, and otherwise
// its plate's tier within them, in doubt. One that may be S+ or below is left in doubt.
// An S+ card takes the one level left or the one its frame match and crest settle there.
const settle = (cell: HeroReading, seen: CardEvidence, lo: number, hi: number) => {
  const { levels, stars, crest, tier } = seen
  if (hi <= BELOW) {
    const sure = lo === hi && !(tier.sure && tier.level !== lo)
    const level = Math.min(hi, Math.max(lo, tier.level))
    const paragon = { ...cell.paragon, level, sure }
    return { ...cell, paragon, refinement: tierStars(tier.stars ?? stars, level, sure) }
  }
  if (lo < 0) return null
  // Without the crest the frame match cannot tell P0 from P2, so the card takes a
  // level only when one is left.
  const level = crest ? levelBetween(levels, crest, lo, hi) : lo === hi ? lo : null
  return level === null
    ? null
    : { ...cell, paragon: atLevel(levels, level, true), refinement: stars }
}

/* The slots with the levels the grid's order settles for cards in doubt. */
export function settleByOrder(
  slots: readonly RosterSlot[],
  evidence: ReadonlyMap<number, CardEvidence>,
): RosterSlot[] {
  const out = [...slots]
  for (const group of groupsOf(slots)) {
    const bounds = group.map((i) => boundsOf(slots[i]!))
    if (!ordered(bounds)) continue
    group.forEach((i, k) => {
      const { frame, cell } = slots[i]!
      const seen = evidence.get(i)
      if (!frame || !cell || !seen || cell.paragon.sure) return
      const top = seen.levels.length - 1
      const [floor, ceiling] = !frame.sure
        ? [LOWEST, top]
        : frame.family === 'below'
          ? [LOWEST, BELOW]
          : [0, top]
      const lo = Math.max(floor, ...bounds.slice(k + 1).map((b) => b?.[0] ?? LOWEST))
      const hi = Math.min(ceiling, ...bounds.slice(0, k).map((b) => b?.[1] ?? top))
      const settled = lo <= hi ? settle(cell, seen, lo, hi) : null
      if (settled) out[i] = { ...slots[i]!, cell: settled }
    })
  }
  return out
}
