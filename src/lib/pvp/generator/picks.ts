/* The heroes a set is chosen from: each hero the levels hold, at those levels,
 * but those kept off teams (withheldHeroes) and those the rules leave out
 * (leaveOut.ts), so the generator page and Generate on the Arena and Teams
 * choose from the same heroes. The generator page adds its lowest paragon to
 * the always-on rules. */

import { TOP_LEVELS, upgradeLevels, type AttrRecord } from '@/lib/characters/attributes'
import { withheldHeroes } from '@/lib/pvp/data/sides'
import { isLeftOut, PVP_RULES, type LeaveOutRule } from '@/lib/pvp/leaveOut'
import type { CharacterType } from '@/lib/types/character'
import type { SlPick } from './types'

export const slPicks = (
  levels: Readonly<Record<string, AttrRecord>>,
  factionOf: (id: number) => string | undefined,
  locked: ReadonlySet<number>,
  rules: readonly LeaveOutRule[] = PVP_RULES,
): SlPick[] =>
  Object.entries(levels).flatMap(([key, record]) => {
    const id = Number(key)
    const faction = factionOf(id)
    const heroLevels = upgradeLevels(record)
    return faction === undefined || locked.has(id) || isLeftOut(heroLevels, rules)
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
