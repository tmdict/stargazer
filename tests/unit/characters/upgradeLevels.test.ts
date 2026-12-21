import { describe, expect, it } from 'vitest'

import { applyAction, fitLevels, pvpBlock, withPick } from '@/lib/characters/upgradeLevels'

// Paragon -1 is Supreme, -2 Mythic+, -3 Mythic, -7 Epic, -6 Epic+; refinement
// -1 is five stars down to -5, one star.

describe('fitLevels', () => {
  it("cuts the weapon to the tier's limit below Supreme+", () => {
    expect(fitLevels({ paragon: -1, refinement: 0 })).toEqual({ paragon: -1, refinement: -2 })
    expect(fitLevels({ paragon: -2, refinement: -1 })).toEqual({ paragon: -2, refinement: -3 })
    expect(fitLevels({ paragon: -3, refinement: -4 })).toEqual({ paragon: -3, refinement: 0 })
  })

  // Rosters from before the picker hold such pairs, and they stay until edited.
  it('keeps a refinement above its paragon from Supreme+ up', () => {
    expect(fitLevels({ paragon: 0, refinement: 2 })).toEqual({ paragon: 0, refinement: 2 })
  })
})

describe('withPick', () => {
  it('lowers the refinement with a lower paragon', () => {
    expect(withPick({ paragon: 3, refinement: 3 }, 'paragon', 1)).toEqual({
      paragon: 1,
      refinement: 1,
    })
  })

  it('keeps the refinement when the paragon still allows it', () => {
    expect(withPick({ paragon: 1, refinement: 1 }, 'paragon', 4)).toEqual({
      paragon: 4,
      refinement: 1,
    })
  })

  it('cuts a refinement pick to what the paragon allows', () => {
    expect(withPick({ paragon: 2, refinement: 0 }, 'refinement', 4)).toEqual({
      paragon: 2,
      refinement: 2,
    })
  })

  it('starts a new EX weapon at one star', () => {
    expect(withPick({ paragon: -7, refinement: 0 }, 'paragon', -2)).toEqual({
      paragon: -2,
      refinement: -5,
    })
  })
})

describe('applyAction', () => {
  it('raises a step from wherever each hero is, the tier first', () => {
    const both = ['paragon', 'refinement'] as const
    expect(applyAction({ paragon: -7, refinement: 0 }, 'raise', ['paragon'])).toEqual({
      paragon: -6,
      refinement: 0,
    })
    expect(applyAction({ paragon: -1, refinement: -2 }, 'raise', both)).toEqual({
      paragon: 0,
      refinement: -1,
    })
    expect(applyAction({ paragon: 0, refinement: 0 }, 'raise', both)).toEqual({
      paragon: 1,
      refinement: 1,
    })
  })

  // Found in review: a Mythic hero came out of Raise with two stars, the new
  // weapon's one and a step.
  it('gives a weapon the tier step unlocks one star', () => {
    expect(applyAction({ paragon: -3, refinement: 0 }, 'raise', ['paragon', 'refinement'])).toEqual(
      { paragon: -2, refinement: -5 },
    )
  })

  // Found in review: Raise and Max cut P0 R4, a pair from before the picker, to
  // P0 R0 or P1 R1.
  it('never lowers a refinement above its paragon', () => {
    const old = { paragon: 0, refinement: 4 }
    expect(applyAction(old, 'max', ['refinement'])).toEqual(old)
    expect(applyAction(old, 'raise', ['paragon', 'refinement'])).toEqual({
      paragon: 1,
      refinement: 4,
    })
  })

  // Reset means an empty entry, so a hero with no weapon gets six stars, not a
  // new weapon's one.
  it('resets a hero with no weapon to six stars', () => {
    expect(applyAction({ paragon: -7, refinement: 0 }, 'reset', ['paragon'])).toEqual({
      paragon: 0,
      refinement: 0,
    })
  })
})

describe('pvpBlock', () => {
  it('takes Supreme+ and up with three stars or more', () => {
    expect(pvpBlock({ paragon: 0, refinement: -3 })).toBeNull()
    expect(pvpBlock({ paragon: 4, refinement: -4 })).toBe('stars')
    expect(pvpBlock({ paragon: -1, refinement: -2 })).toBe('tier')
  })
})
