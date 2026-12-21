/* The backdrop behind a picture of a rarity tier, a top-to-bottom gradient.
   Its colours are variables.css's tier list; the stops place them, so a style
   and an SVG gradient (whose stops take the colour as a style) draw the same
   one. */

import { duelPickTier } from '@/lib/hd/units'
import type { CharacterType } from '@/lib/types/character'

type BackdropTier = 'rare' | 'elite' | 'epic' | 'legendary' | 'mythic' | 'supreme'

// A colour and where it sits, in percent from the top.
type BackdropStop = readonly [color: string, at: number]

const stops = (tier: BackdropTier, at: readonly number[]): readonly BackdropStop[] =>
  at.map((offset, i) => [`var(--tier-${tier}-backdrop-${i + 1})`, offset])

export const BACKDROP_STOPS: Record<BackdropTier, readonly BackdropStop[]> = {
  rare: stops('rare', [50, 100]),
  elite: stops('elite', [0, 50, 100]),
  epic: stops('epic', [0, 50, 100]),
  legendary: stops('legendary', [0, 50, 100]),
  mythic: stops('mythic', [0, 50, 100]),
  supreme: stops('supreme', [0, 25, 50, 75, 100]),
}

// The two pale tiers, where text set on the backdrop has to be dark.
export const isPaleTier = (tier: BackdropTier): boolean => tier === 'mythic' || tier === 'supreme'

const HERO_TIERS: Record<string, BackdropTier> = { rare: 'rare', a: 'elite', s: 'epic' }

// A hero's tier by the `level` of its data file.
export const heroTier = (level: string): BackdropTier | undefined => HERO_TIERS[level]

export const tierBackdrop = (tier: BackdropTier): string =>
  `linear-gradient(${BACKDROP_STOPS[tier].map(([color, at]) => `${color} ${at}%`).join(', ')})`

export const heroBackdrop = (level: string): string | undefined => {
  const tier = heroTier(level)
  return tier && tierBackdrop(tier)
}

/** The fill an Honor Duel list draws a pick on: its tier's, as the board fills
 * the unit once placed, in place of the hero's own rarity. */
export const duelPickBackdrop = (pick: CharacterType): string => tierBackdrop(duelPickTier(pick.id))
