import { describe, expect, it } from 'vitest'

import { belowParagon, isLeftOut, PVP_RULES } from '@/lib/pvp/leaveOut'

// Paragon -1 is Supreme; refinement -3 is three stars, -4 two.

describe('isLeftOut', () => {
  it('takes Supreme+ and up with three stars or more', () => {
    expect(isLeftOut({ paragon: 0, refinement: -3 }, PVP_RULES)).toBe(false)
    expect(isLeftOut({ paragon: 4, refinement: -4 }, PVP_RULES)).toBe(true)
    expect(isLeftOut({ paragon: -1, refinement: -2 }, PVP_RULES)).toBe(true)
  })

  it('leaves out heroes below a lowest paragon', () => {
    const rules = [...PVP_RULES, belowParagon(3)]
    expect(isLeftOut({ paragon: 3, refinement: 0 }, rules)).toBe(false)
    expect(isLeftOut({ paragon: 2, refinement: 2 }, rules)).toBe(true)
  })
})
