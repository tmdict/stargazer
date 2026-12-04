import { describe, expect, it } from 'vitest'

import { Grid } from '@/lib/grid'
import { getCharacterSkill, SkillManager } from '@/lib/skills/skill'
import { Team } from '@/lib/types/team'
import { NO_LOOKUPS, placeOnTile } from '../fixtures/skills'

// Estrilda (129, Gallant Charge) charges down her own lane when the battle
// starts: Zandrok's band, one lane wide.
const ESTRILDA = 129

describe('estrilda (Gallant Charge)', () => {
  it('outlines her own lane and keeps it as its zone', () => {
    const grid = new Grid()
    const skillManager = new SkillManager(NO_LOOKUPS)
    placeOnTile(grid, 4, ESTRILDA, Team.ALLY)
    getCharacterSkill(ESTRILDA)!.onActivate({
      grid,
      hexId: 4,
      team: Team.ALLY,
      characterId: ESTRILDA,
      skillManager,
      lookups: NO_LOOKUPS,
    })

    // Tile 4 is on the s = 0 lane, which runs 4, 9, 16, 23, 30, 37, 42.
    const edges = skillManager
      .getSkillLines()
      .map(({ fromHexId, toHexId, fromCorner }) => ({ fromHexId, toHexId, fromCorner }))
    expect(edges).toEqual(
      expect.arrayContaining([
        { fromHexId: 4, toHexId: 42, fromCorner: 3 },
        { fromHexId: 4, toHexId: 42, fromCorner: 0 },
      ]),
    )
    expect(edges).toHaveLength(2)
    expect(skillManager.getMarkedTiles(ESTRILDA, Team.ALLY).sort((a, b) => a - b)).toEqual([
      4, 9, 16, 23, 30, 37, 42,
    ])
  })
})
