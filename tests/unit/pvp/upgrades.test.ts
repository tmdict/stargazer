import { describe, expect, it } from 'vitest'

import { rivalryPoints } from '@/lib/pvp/data/upgrades'

describe('rivalryPoints', () => {
  // The prices start at P0 and R0: a lower level looked up as it is reads past
  // the start and turns the win chance into NaN.
  it('prices a level below zero as P0 or R0', () => {
    const prices = { paragon: { wilder: [5, 6, 7, 8, 9] }, refinement: [0, 1, 2, 3, 4] }
    expect(rivalryPoints(prices, { faction: 'wilder', paragon: 4, refinement: -3 })).toBe(9)
    expect(rivalryPoints(prices, { faction: 'wilder', paragon: -1, refinement: -2 })).toBe(5)
  })
})
