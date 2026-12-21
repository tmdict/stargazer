/* The heroes a set is chosen from: each hero the levels hold, at those levels,
 * but those kept off teams (withheldHeroes) and those the generator can't use
 * (pvpBlock), so the generator page and Generate on the Arena and Teams choose
 * from the same heroes. */

import { TOP_LEVELS, upgradeLevels, type AttrRecord } from '@/lib/characters/attributes'
import { pvpBlock } from '@/lib/characters/upgradeLevels'
import { withheldHeroes } from '@/lib/pvp/data/sides'
import type { CharacterType } from '@/lib/types/character'
import type { SlPick } from './types'

export const slPicks = (
  levels: Readonly<Record<string, AttrRecord>>,
  factionOf: (id: number) => string | undefined,
  locked: ReadonlySet<number>,
): SlPick[] =>
  Object.entries(levels).flatMap(([key, record]) => {
    const id = Number(key)
    const faction = factionOf(id)
    const heroLevels = upgradeLevels(record)
    return faction === undefined || locked.has(id) || pvpBlock(heroLevels)
      ? []
      : [{ id, faction, ...heroLevels }]
  })

/* The picks of a roster's levels, or of every hero at the top levels where
 * there is none. */
export const rosterPicks = (
  heroes: readonly CharacterType[],
  levels: Readonly<Record<string, AttrRecord>> | null,
): SlPick[] => {
  const factions = new Map(heroes.map((c) => [c.id, c.faction]))
  return slPicks(
    levels ?? Object.fromEntries(heroes.map((c) => [c.id, TOP_LEVELS])),
    (id) => factions.get(id),
    withheldHeroes(heroes),
  )
}
