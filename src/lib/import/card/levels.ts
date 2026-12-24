/* A card's levels from what its frame match, crest, star row and plate show
 * together: the family settles whether the paragon frame or the tier counts, and
 * the game's limits on stars cross-check them. */

import { weaponTop } from '@/lib/characters/upgradeLevels'
import { atLevel, frameFamily, frameTrusted, leadsNext, levelBetween } from './frames'
import type {
  CrestReading,
  EdgeReading,
  FrameFamilyReading,
  HeroReading,
  RefinementReading,
  TierReading,
} from './types'

/* A tier's refinement from the star row: none below Mythic+, else the row's, in
 * doubt where it holds more stars than the tier allows. `sure` is the tier's. */
export const tierStars = (
  stars: RefinementReading,
  tier: number,
  sure: boolean,
): RefinementReading => {
  const top = weaponTop(tier)
  if (top === null) return { ...stars, level: 0, sure }
  return { ...stars, level: Math.min(stars.level, top), sure: stars.sure && stars.level <= top }
}

/* A card's levels as its family has them: below S+ its tier, with the stars the tier
 * allows. The tier is in doubt whenever the family is, and wherever the star row
 * does not bear it out: a tier with an EX weapon needs a sure row of no more stars
 * than it allows, and one with none no sure full row. A sure count of stars the tier
 * allows stands whichever the family. */
export const withFamily = (
  cell: HeroReading,
  frame: FrameFamilyReading,
  tier: TierReading,
): HeroReading => {
  if (frame.family === 'below') {
    const top = weaponTop(tier.level)
    const { refinement } = cell
    const stars = tier.stars ?? refinement
    const borneOut =
      top === null ? !(refinement.full && refinement.sure) : stars.sure && stars.level <= top
    const sure = frame.sure && tier.sure && borneOut
    return {
      ...cell,
      paragon: { ...cell.paragon, level: tier.level, sure },
      refinement: tierStars(stars, tier.level, sure),
    }
  }
  return {
    ...cell,
    paragon: { ...cell.paragon, sure: frame.sure && leadsNext(cell.paragon) },
    refinement: { ...cell.refinement, sure: frame.sure && cell.refinement.sure },
  }
}

// How far past halfway a top edge must be to settle a level. On P0 to P3 result cards,
// shrunk and compressed copies of them included, the edge of a trusted frame names
// another level than the card's by 0.12 at most.
const EDGE_LEAD = 0.15

/* A card's paragon as its frame match and its frame's top edge have it: of the P0 to
 * P3 frames too close to call, a clear top edge settles which it is, and a clear edge
 * against a clear match leaves the level in doubt. The whole-frame match never counts a
 * crown against a frame without one, so P0, P2 and P3 can come out alike there and not
 * at the edge. A P4 card's edge can name any of them, so where P4 is as close the edge
 * settles nothing. */
export const withTopEdge = (
  cell: HeroReading,
  edge: EdgeReading | null,
  levels: readonly number[],
): HeroReading => {
  const { paragon } = cell
  const close = (level: number): boolean =>
    !leadsNext({ score: paragon.score, runnerUp: levels[level]! })
  if (!edge || edge.lead < EDGE_LEAD || close(4) || !frameTrusted(paragon)) return cell
  if (edge.level === paragon.level) return { ...cell, paragon: { ...paragon, sure: true } }
  if (leadsNext(paragon)) return { ...cell, paragon: { ...paragon, sure: false } }
  return close(edge.level) ? { ...cell, paragon: atLevel(levels, edge.level, true) } : cell
}

/* A card on a screen that has no other evidence of its family: at its tier when its
 * frame match finds it below S+, else as the match reads it. On result screens one
 * paragon frame scored under 0.5, a winged P4 its tier reading leaves in doubt, and
 * the ten cards below S+ scored 0.32 to 0.55. */
export const withTierBelow = (cell: HeroReading, tier: TierReading): HeroReading => {
  const frame = frameFamily(cell.paragon)
  return frame.family === 'below' ? withFamily(cell, frame, tier) : cell
}

/* A card's levels as its family and its crest have them, where the crest shows. A card
 * whose frame leans to S+ but is in doubt is P0 when its crest is sure of it and its
 * row surely holds five or six plain stars, which no lower tier allows. One that leans
 * below S+ is not: a row of white sparkles on the hero's headwear can read as a full
 * row. */
export const withCrest = (
  cell: HeroReading,
  frame: FrameFamilyReading,
  crest: CrestReading | null,
  levels: readonly number[],
  tier: TierReading,
): HeroReading => {
  const read = withFamily(cell, frame, tier)
  if (!crest) return read
  if (!frame.sure) {
    const { refinement } = cell
    const bare =
      frame.family === 'paragon' &&
      crest.sure &&
      crest.level === 0 &&
      refinement.level >= -1 &&
      refinement.level <= 0 &&
      refinement.sure
    return bare ? { ...read, paragon: atLevel(levels, 0, true), refinement } : read
  }
  if (frame.family === 'below') return read
  const level = levelBetween(levels, crest, 0, levels.length - 1)
  const paragon = level === null ? { ...read.paragon, sure: false } : atLevel(levels, level, true)
  return { ...read, paragon }
}
