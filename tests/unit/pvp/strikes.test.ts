import { describe, expect, it } from 'vitest'

import { strikesOf } from '@/lib/pvp/generator/strikes'

const ALNA = 100
const ORION = 120
const ANEVA = 133

// Aneva's guillotine goes to the enemy unit closest to the tile mirroring
// hers across the board's middle: tile 41 for her tile 3, tile 43 for tile 5.
describe('strikesOf', () => {
  const data = {
    maps: [
      {
        key: 'arena1',
        teams: [
          {
            placements: [
              { c: [[3, ORION] as [number, number], [5, ALNA] as [number, number]], s: [] },
            ],
          },
        ],
      },
      { key: 'arena2', teams: [{ placements: [] }] },
    ],
    placement: { lists: { damage: [ORION] } },
  }

  // Guards the bug where a recorded formation stood as the enemy flipped left
  // to right, on the tiles mirroring its own, when an enemy stands half a turn
  // round the board: Orion from tile 3 on tile 43, Alna from tile 5 on tile 41.
  it('stands a recorded formation as the enemy half a turn round the board', () => {
    const shares = strikesOf(data)('arena1', ANEVA, 'damage')!
    expect(shares.get(5)).toBe(1)
    expect(shares.get(3)).toBe(0)
  })

  // Guards the bug where a recorded phantimal stood under its short number,
  // which is also a hero's: phantimal 5 on the tile her skill goes to counted
  // as hero 5.
  it('stands a recorded phantimal as itself, never as the hero sharing its number', () => {
    const phantimal = {
      maps: [
        { key: 'arena1', teams: [{ placements: [{ c: [], s: [[3, 5] as [number, number]] }] }] },
      ],
      placement: { lists: { damage: [5] } },
    }
    expect(strikesOf(phantimal)('arena1', ANEVA, 'damage')!.get(5)).toBe(0)
  })

  it('has nothing for a map with no recorded formation', () => {
    const strikes = strikesOf(data)
    expect(strikes('arena2', ANEVA, 'damage')).toBeUndefined()
    expect(strikes('arena3', ANEVA, 'damage')).toBeUndefined()
  })
})
