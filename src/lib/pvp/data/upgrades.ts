/* A hero's Rivalry points at its upgrade levels, at the data file's prices,
 * for the upgrade gaps both pages count. An empty slot has none. */

import { countedLevel } from '@/lib/characters/upgradeLevels'
import type { SlPrices } from './types'

export interface SlLevels {
  faction: string
  paragon: number
  refinement: number
}

// The prices start at P0 and R0, which a level below zero counts as.
export const rivalryPoints = (prices: SlPrices, hero: SlLevels): number =>
  prices.paragon[hero.faction]![countedLevel(hero.paragon)]! +
  prices.refinement[countedLevel(hero.refinement)]!

const topPoints = (prices: SlPrices, faction: string): number =>
  prices.paragon[faction]!.at(-1)! + prices.refinement.at(-1)!

// What a hero falls short of the top levels, in Rivalry points.
export const shortfall = (prices: SlPrices, hero: SlLevels): number =>
  topPoints(prices, hero.faction) - rivalryPoints(prices, hero)

// What an empty slot falls short of a hero at the top levels.
export const emptyShortfall = (prices: SlPrices): number =>
  Math.max(...Object.keys(prices.paragon).map((faction) => topPoints(prices, faction)))
