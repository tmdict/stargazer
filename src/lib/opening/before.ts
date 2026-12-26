/* What each hero's own skills protect before any unit acts, for the boards'
 * arrows. It holds whichever side attacks; what comes with a first turn does
 * not, so only the Opening list tells it. */

import { heroOf, UNIT_LOOKUPS } from '@/lib/characters/unitData'
import type { OpeningProtection, SkillLookups } from '@/lib/skills/skill'
import { OPENING_TABLE } from './pack'

/* Each hero's, by name. */
export const protections: ReadonlyMap<string, readonly OpeningProtection[]> = new Map(
  [...OPENING_TABLE].map(([hero, entries]) => [
    hero,
    entries.flatMap((entry) =>
      // Of the conditions an entry can have, a board can tell only a target.
      !('stage' in entry) ||
      entry.stage === 'turn' ||
      entry.mode !== undefined ||
      entry.needs?.some((need) => need !== 'target')
        ? []
        : entry.effects.flatMap((effect): OpeningProtection[] =>
            effect.effect === 'protect' &&
            !effect.at &&
            (effect.on === 'self' || effect.on === 'target')
              ? [
                  {
                    type: effect.type,
                    on: effect.on,
                    everyone: effect.from === 'everyone',
                    needsTarget: effect.on === 'target' || !!entry.needs?.includes('target'),
                  },
                ]
              : [],
          ),
    ),
  ]),
)

const byUnit = new Map<number, readonly OpeningProtection[]>()
const opensWith = (id: number): readonly OpeningProtection[] => {
  const known = byUnit.get(id) ?? protections.get(heroOf(id) ?? '') ?? []
  byUnit.set(id, known)
  return known
}

export const BOARD_LOOKUPS: SkillLookups = {
  ...UNIT_LOOKUPS,
  opensWith,
}
