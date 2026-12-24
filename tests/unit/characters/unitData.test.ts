import { describe, expect, it } from 'vitest'

import { PLACEHOLDERS } from '@/lib/characters/placeholder'
import { UNIT_LOOKUPS } from '@/lib/characters/unitData'

const ELIJAH = 68
const LAILAH = 10068

describe('isMelee', () => {
  it.each<[string, number, boolean]>([
    ['a ranged owner', ELIJAH, false],
    ['a melee companion of a ranged owner', LAILAH, true],
    ['an undecided placeholder', PLACEHOLDERS[0]!.id, false],
  ])('of %s', (_, unitId, expected) => {
    expect(UNIT_LOOKUPS.isMelee(unitId)).toBe(expected)
  })
})
