/* The review rules shared by every import's plan: a reviewer's correction of
 * one card, the state the review shows for it, and the hero and levels the
 * card contributes once reviewed. */

import { ATTR_PARAGON, ATTR_REFINEMENT, type AttrRecord } from '@/lib/characters/attributes'
import {
  changedKinds,
  hasWeapon,
  levelName,
  weaponTop,
  withPick,
  type UpgradeKind,
  type UpgradeLevels,
} from '@/lib/characters/upgradeLevels'
import type { HeroReading } from './card/types'

export interface CellOverride {
  characterId?: number | null
  paragon?: number
  refinement?: number
}

export type CellState = 'sure' | 'review' | 'paragon' | 'refinement' | 'none' | 'duplicate'

export type ReviewPart = 'hero' | 'paragon' | 'refinement'

// In the order the review asks them.
export const REVIEW_PARTS: readonly ReviewPart[] = ['hero', 'paragon', 'refinement']

/* The parts of a cell the review asks to confirm: the hero, the paragon and
 * the refinement, each until read surely or edited (a doubtful frame match puts
 * the paragon or tier in doubt, and a paragon card's refinement with it). A tier
 * with no EX weapon has no refinement to ask. A paragon or tier answered in place
 * of the one read asks a refinement read surely when it allows no level that high,
 * and when the tier read has no EX weapon, whose refinement is no reading of the
 * row. A pair read surely that the game does not allow asks both, since either can
 * be the misread one. A cell removed in review, or that nobody recognised or
 * picked, has none to confirm. */
export const doubtfulParts = (cell: HeroReading, override: CellOverride = {}): ReviewPart[] => {
  if (override.characterId === null) return []
  if (override.characterId === undefined && !cell.recognised) return []
  const parts: ReviewPart[] = []
  if (override.characterId === undefined && !cell.sure) parts.push('hero')
  const top = weaponTop(override.paragon ?? cell.paragon.level)
  const asks = override.refinement === undefined && top !== null
  const read = cell.refinement.sure && hasWeapon(cell.paragon.level)
  const clash = asks && read && cell.refinement.level > top
  if (override.paragon === undefined && (!cell.paragon.sure || clash)) parts.push('paragon')
  if (asks && (!read || clash)) parts.push('refinement')
  return parts
}

/* The correction a cell's asked parts are counted against: a removal, or a
 * hero picked for a cell nobody recognised. Any other correction settles a part
 * the reading left in doubt, which stays asked about. */
export const askedOverride = (cell: HeroReading, override: CellOverride = {}): CellOverride =>
  override.characterId === null || (override.characterId !== undefined && !cell.recognised)
    ? { characterId: override.characterId }
    : {}

/* The parts a cell asks about, settled or not. A cell that asks about several
 * keeps a confirm button for each, a settled one shown as done, so that no
 * button moves or changes what it confirms while the cell is worked through. */
export const askedParts = (cell: HeroReading, override: CellOverride = {}): ReviewPart[] => {
  const counted = askedOverride(cell, override)
  const read = doubtfulParts(cell, counted)
  // A tier answered can put stars read surely in doubt, and one with no EX weapon
  // leaves no stars to ask.
  const answered = doubtfulParts(cell, { ...counted, paragon: override.paragon })
  const parts: ReviewPart[] = read.filter((part) => part !== 'refinement')
  const stars = read.includes('refinement') || answered.includes('refinement')
  if (stars && hasWeapon(override.paragon ?? cell.paragon.level)) parts.push('refinement')
  return parts
}

/* The one level a pick in a cell's pill answers: the tier when the pick changed
 * it, else the stars. The stars the picker fits to a tier picked are no answer,
 * and stay asked wherever the reading does not settle them. */
export const answeredKind = (shown: UpgradeLevels, next: UpgradeLevels): UpgradeKind | undefined =>
  changedKinds(shown, next)[0]

/* A level as a confirm button names it: the upgrade's icon and number from S+ and
 * R0 up, below them the tier's name or the star count. */
export const levelReading = (
  kind: UpgradeKind,
  level: number,
  t: Parameters<typeof levelName>[2],
): string => (level >= 0 ? `{${kind}}${level}` : levelName(kind, level, t))

// The state a cell shows while a part is its first in doubt.
export const PART_STATE: Record<ReviewPart, CellState> = {
  hero: 'review',
  paragon: 'paragon',
  refinement: 'refinement',
}

/* The state the review shows for a cell: `none` when nobody recognised or
 * picked it, else its first doubtful part, else `sure`. */
export const cellState = (cell: HeroReading, override: CellOverride = {}): CellState => {
  if (override.characterId === null) return 'sure'
  if (override.characterId === undefined && !cell.recognised) return 'none'
  const first = doubtfulParts(cell, override)[0]
  return first ? PART_STATE[first] : 'sure'
}

/* The hero a cell contributes: the override when one was made (null =
 * removed), else the top candidate. */
export const reviewedCharacterId = (
  cell: HeroReading | undefined,
  override: CellOverride | undefined,
): number | null => {
  if (override && override.characterId !== undefined) return override.characterId
  return cell?.recognised ? (cell.candidates[0]?.characterId ?? null) : null
}

// One screenshot's reading of a card as reviewed: the reading, and the hero and
// levels it gives.
export interface ReviewedCard {
  shotId: string
  key: string
  cell: HeroReading
  characterId: number | null
  paragon: number
  refinement: number
  state: CellState
  doubtful: ReviewPart[]
  asked: ReviewPart[]
  edited: boolean
}

export const reviewedCard = (
  shotId: string,
  key: string,
  cell: HeroReading,
  override: CellOverride = {},
): ReviewedCard => {
  return {
    shotId,
    key,
    cell,
    characterId: reviewedCharacterId(cell, override),
    ...reviewedLevels(cell, override),
    state: cellState(cell, override),
    doubtful: doubtfulParts(cell, override),
    asked: askedParts(cell, override),
    edited: Object.keys(override).length > 0,
  }
}

/* The levels a cell contributes, each the override when one was made, else
 * the reading, as a pair the game allows. */
export const reviewedLevels = (
  cell: HeroReading | undefined,
  override: CellOverride = {},
): UpgradeLevels => {
  const paragon = override.paragon ?? cell?.paragon.level ?? 0
  const refinement = override.refinement ?? cell?.refinement.level ?? 0
  return withPick({ paragon, refinement }, 'refinement', refinement)
}

// Those levels as a saved hero's attributes, which leave out a level of 0.
export const reviewedAttrs = (
  cell: HeroReading | undefined,
  override: CellOverride = {},
): AttrRecord => {
  const attrs: AttrRecord = {}
  const { paragon, refinement } = reviewedLevels(cell, override)
  if (paragon) attrs[ATTR_PARAGON] = paragon
  if (refinement) attrs[ATTR_REFINEMENT] = refinement
  return attrs
}
