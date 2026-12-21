/* What each paragon and refinement level means: the tier or the EX weapon's
 * stars it stands for, the pairs the game allows, and the steps between levels.
 * Everything that stores, shows or uses a level asks this module.
 *
 * Paragon: 1 to 4 are Paragon 1 to 4 and 0 is Supreme+; below zero the tiers
 * count down from Supreme (-1) to Common (-12).
 * Refinement: 1 to 4 are R1 to R4 and 0 is six stars; below zero the stars
 * count down from five (-1) to one (-5). A tier below Mythic+ has no EX weapon,
 * and its refinement stays 0. */

import upgrades from '@/data/upgrades.json'

export type UpgradeKind = 'paragon' | 'refinement'

export interface UpgradeLevels {
  paragon: number
  refinement: number
}

export const UPGRADE_KINDS: readonly UpgradeKind[] = ['paragon', 'refinement']

export const LEVEL_RANGE: Readonly<Record<UpgradeKind, { min: number; max: number }>> = {
  paragon: { min: -12, max: upgrades.paragon.maxLevel },
  refinement: { min: -5, max: upgrades.refinement.maxLevel },
}

// Lowest first, as the game counts them.
export const levelsOfKind = (kind: UpgradeKind): number[] => {
  const { min, max } = LEVEL_RANGE[kind]
  return Array.from({ length: max - min + 1 }, (_, i) => min + i)
}

type TierFamily = 'common' | 'rare' | 'elite' | 'epic' | 'legendary' | 'mythic' | 'supreme'

export interface Tier {
  family: TierFamily
  plus: boolean
}

// From Supreme (-1) down to Common (-12).
const TIERS: readonly Tier[] = [
  { family: 'supreme', plus: false },
  { family: 'mythic', plus: true },
  { family: 'mythic', plus: false },
  { family: 'legendary', plus: true },
  { family: 'legendary', plus: false },
  { family: 'epic', plus: true },
  { family: 'epic', plus: false },
  { family: 'elite', plus: true },
  { family: 'elite', plus: false },
  { family: 'rare', plus: true },
  { family: 'rare', plus: false },
  { family: 'common', plus: false },
]

// The tier a paragon below zero stands for.
export const tierOf = (paragon: number): Tier | undefined =>
  paragon < 0 ? TIERS[-paragon - 1] : undefined

// The stars a refinement of 0 or below shows: six at R0, one at -5.
export const starsOf = (refinement: number): number => refinement + 6

/* The highest refinement a tier allows, or null when it has no EX weapon:
 * refinement N needs Paragon N, six stars need Supreme+, Supreme takes up to
 * four stars and Mythic+ up to three. */
export const weaponTop = (paragon: number): number | null =>
  paragon >= 0 ? paragon : paragon === -1 ? -2 : paragon === -2 ? -3 : null

export const hasWeapon = (paragon: number): boolean => weaponTop(paragon) !== null

/* The pair a hero is stored with. Below Supreme+ the weapon is cut to what the
 * tier allows, so a hero has one stored form. At Supreme+ and above a
 * refinement above its paragon is kept: rosters from before the picker hold
 * such pairs, and they change only when the hero is edited. */
export const fitLevels = ({ paragon, refinement }: UpgradeLevels): UpgradeLevels => {
  if (paragon >= 0) return { paragon, refinement }
  const top = weaponTop(paragon)
  return { paragon, refinement: top === null ? 0 : Math.min(refinement, top) }
}

export const allowsLevel = (levels: UpgradeLevels, kind: UpgradeKind, level: number): boolean => {
  if (kind === 'paragon') return true
  const top = weaponTop(levels.paragon)
  return top !== null && level <= top
}

const withParagon = (levels: UpgradeLevels, paragon: number, newWeapon: number): UpgradeLevels => {
  const top = weaponTop(paragon)
  if (top === null) return { paragon, refinement: 0 }
  const refinement = hasWeapon(levels.paragon) ? levels.refinement : newWeapon
  return { paragon, refinement: Math.min(refinement, top) }
}

/* The levels after one pick. A lower tier lowers the weapon with it, so a pick
 * given to several heroes leaves each with what its tier allows, and a hero
 * picked up from a tier with no EX weapon starts at one star, as a new weapon
 * does in the game. */
export const withPick = (
  levels: UpgradeLevels,
  kind: UpgradeKind,
  level: number,
): UpgradeLevels => {
  if (kind === 'paragon') return withParagon(levels, level, LEVEL_RANGE.refinement.min)
  const top = weaponTop(levels.paragon)
  return { paragon: levels.paragon, refinement: top === null ? 0 : Math.min(level, top) }
}

// The upgrades a pick changed, for a host that sets one upgrade at a time.
export const changedKinds = (before: UpgradeLevels, next: UpgradeLevels): UpgradeKind[] =>
  UPGRADE_KINDS.filter((kind) => next[kind] !== before[kind])

export type LevelAction = 'reset' | 'raise' | 'max'

/* One hero's levels after the roster page's or a board's Reset, Raise or Max
 * on the chosen upgrades, the tier first since it sets the weapon's room.
 * Raise climbs one step from wherever the hero is (Epic to Epic+, Supreme to
 * Supreme+, P1 to P2, four stars to five) as far as the tier allows; a weapon
 * the tier step unlocks is that step, so it starts at one star. Raise and Max
 * never lower a level: a refinement above its paragon, from before the picker,
 * stays. Reset goes back to Supreme+ with six stars, what an empty entry
 * means, so a hero with no weapon gets six stars rather than a new weapon's
 * one. */
export const applyAction = (
  levels: UpgradeLevels,
  action: LevelAction,
  kinds: readonly UpgradeKind[],
): UpgradeLevels => {
  let next = levels
  for (const kind of UPGRADE_KINDS) {
    if (!kinds.includes(kind)) continue
    if (action === 'reset') {
      next = kind === 'paragon' ? withParagon(next, 0, 0) : withPick(next, kind, 0)
      continue
    }
    if (action === 'raise' && kind === 'refinement' && !hasWeapon(levels.paragon)) continue
    const { max } = LEVEL_RANGE[kind]
    const raised = withPick(next, kind, action === 'max' ? max : Math.min(next[kind] + 1, max))
    next = hasWeapon(next.paragon)
      ? { ...raised, refinement: Math.max(raised.refinement, next.refinement) }
      : raised
  }
  return next
}

// The team generator and Who Would Win? take heroes at Supreme+ or higher with
// three stars or more.
export const pvpBlock = (levels: UpgradeLevels): 'tier' | 'stars' | null =>
  levels.paragon < 0 ? 'tier' : levels.refinement < -3 ? 'stars' : null

/* Sums and prices count a level below zero as 0: a missing star costs nothing,
 * and a hero below Supreme+ counts as P0. */
export const countedLevel = (level: number): number => Math.max(level, 0)

type Translate = (key: string, vars?: Record<string, number>) => string

/* A level's name: Paragon and Refinement with their number from Supreme+ and
 * six stars up, as the rest of the site names them, and below them the game's
 * tier name or the weapon's star count. */
export const levelName = (kind: UpgradeKind, level: number, t: Translate): string => {
  const tier = kind === 'paragon' ? tierOf(level) : undefined
  if (tier) return `${t(`game.${tier.family}`)}${tier.plus ? '+' : ''}`
  if (kind === 'refinement' && level < 0) return t('app.ex-stars', { count: starsOf(level) })
  return `${t(`app.${kind}`)} ${level}`
}

export const levelsName = (levels: UpgradeLevels, t: Translate): string =>
  `${levelName('paragon', levels.paragon, t)}, ${
    hasWeapon(levels.paragon)
      ? levelName('refinement', levels.refinement, t)
      : t('app.no-ex-weapon')
  }`

/* The picture's name in the data pack's upgrade folder: the tier's badge, or
 * the weapon's star, which is one plain star up to six and its own colour
 * from R1. */
export const levelArt = (kind: UpgradeKind, level: number): string => {
  if (kind === 'refinement') return level > 0 ? `star-r${level}` : 'star'
  if (level > 0) return `paragon-${level}`
  if (level === 0) return 'supreme-plus'
  const tier = tierOf(level)!
  return tier.plus ? `${tier.family}-plus` : tier.family
}
