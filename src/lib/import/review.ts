/* The review rules shared by every import's plan: a reviewer's correction of
 * one card, the state the review shows for it, and the hero and levels the
 * card contributes once reviewed. */

import { ATTR_PARAGON, ATTR_REFINEMENT, type AttrRecord } from '@/lib/characters/attributes'
import {
  allowedLevels,
  changedKinds,
  hasWeapon,
  levelName,
  starsOf,
  weaponTop,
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

/* A level as a card's own reading or an answer gives it, before the pair is
 * fitted: `sure` when read surely or answered. */
export interface SaidLevel {
  level: number
  sure: boolean
  answered: boolean
}

export type SaidLevels = Record<UpgradeKind, SaidLevel>

// The stars read at a tier with no EX weapon are no reading of the row.
const saidLevels = (cell: HeroReading, override: CellOverride): SaidLevels => {
  const of = (kind: UpgradeKind, sure: boolean): SaidLevel => {
    const answer = override[kind]
    const answered = answer !== undefined
    return { level: answer ?? cell[kind].level, sure: answered || sure, answered }
  }
  return {
    paragon: of('paragon', cell.paragon.sure),
    refinement: of('refinement', cell.refinement.sure && hasWeapon(cell.paragon.level)),
  }
}

/* The levels a pair of readings asks about: each in doubt, and both where they are
 * a pair the game does not allow, since either can be the misread one. A tier with
 * no EX weapon has no stars to ask, and is asked itself when another card surely
 * shows a full row, six stars or more. A level answered is not asked again. */
export const doubtfulLevels = ({ paragon, refinement }: SaidLevels): UpgradeKind[] => {
  const top = weaponTop(paragon.level)
  const clash = refinement.sure && refinement.level > (top ?? -1)
  const levels: UpgradeKind[] = []
  if (!paragon.answered && (!paragon.sure || clash)) levels.push('paragon')
  if (top !== null && !refinement.answered && (!refinement.sure || clash)) levels.push('refinement')
  return levels
}

/* The parts of a cell the review asks to confirm: the hero until read surely or
 * edited, and its levels (doubtfulLevels). A cell removed in review, or that nobody
 * recognised or picked, has none to confirm. */
export const doubtfulParts = (cell: HeroReading, override: CellOverride = {}): ReviewPart[] => {
  if (override.characterId === null) return []
  if (override.characterId === undefined && !cell.recognised) return []
  const levels = doubtfulLevels(saidLevels(cell, override))
  return override.characterId === undefined && !cell.sure ? ['hero', ...levels] : levels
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
 * R0 up, below them the tier's name or the star count, which the player compares
 * with the stars on the screenshot's card. */
export const levelReading = (
  kind: UpgradeKind,
  level: number,
  t: Parameters<typeof levelName>[2],
): string => {
  if (level >= 0) return `{${kind}}${level}`
  if (kind === 'refinement') return t('app.ex-stars', { count: starsOf(level) })
  return levelName(kind, level, t)
}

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
// levels it gives, with those levels as read or answered (`said`).
export interface ReviewedCard {
  shotId: string
  key: string
  cell: HeroReading
  characterId: number | null
  paragon: number
  refinement: number
  said: SaidLevels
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
    said: saidLevels(cell, override),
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
  return allowedLevels({ paragon, refinement })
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
