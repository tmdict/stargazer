import { beforeEach, describe, expect, it } from 'vitest'

import { canPlaceCharacterOnTeam, setMaxTeamSize } from '@/lib/characters/character'
import { COMPANION_ID_OFFSET } from '@/lib/characters/unitIds'
import { Grid } from '@/lib/grid'
import { Team } from '@/lib/types/team'
import { SMALL_BLOCKED_ARENA, SMALL_GRID } from '../fixtures/grid'

describe('character.ts', () => {
  let grid: Grid

  beforeEach(() => {
    grid = new Grid(SMALL_GRID, SMALL_BLOCKED_ARENA)
  })

  describe('Edge cases', () => {
    it('should count companions toward the team-size limit', () => {
      const companionId = COMPANION_ID_OFFSET + 100

      expect(canPlaceCharacterOnTeam(grid, 100, Team.ALLY)).toBe(true)
      expect(canPlaceCharacterOnTeam(grid, companionId, Team.ALLY)).toBe(true)

      // Fill team to limit
      setMaxTeamSize(grid, Team.ALLY, 1)
      const tile = grid.getTileById(1)
      tile.characterId = 100
      tile.team = Team.ALLY

      expect(canPlaceCharacterOnTeam(grid, 101, Team.ALLY)).toBe(false)
      expect(canPlaceCharacterOnTeam(grid, companionId, Team.ALLY)).toBe(false)
    })
  })
})
