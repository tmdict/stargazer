import { describe, expect, it } from 'vitest'

import { PLACEHOLDERS } from '@/lib/characters/placeholder'
import { UNIT_LOOKUPS } from '@/lib/characters/unitData'

const ELIJAH = 68
const LAILAH = 10068
const DARK_CREATURE = 7004

describe('isMelee', () => {
  it.each<[string, number, boolean]>([
    ['a ranged owner', ELIJAH, false],
    ['a melee companion of a ranged owner', LAILAH, true],
    ['an undecided placeholder', PLACEHOLDERS[0]!.id, false],
    // Guards the bug where every Honor Duel creature counted as melee.
    ['an Honor Duel creature that attacks from afar', DARK_CREATURE, false],
  ])('of %s', (_, unitId, expected) => {
    expect(UNIT_LOOKUPS.isMelee(unitId)).toBe(expected)
  })
})
