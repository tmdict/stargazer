import { beforeEach, describe, expect, it } from 'vitest'

import { executePlaceCharacter } from '@/lib/characters/place'
import { executeRemoveCharacter } from '@/lib/characters/remove'
import { Grid } from '@/lib/grid'
import { SkillManager } from '@/lib/skills/skill'
import { Team } from '@/lib/types/team'
import { KULU } from '../fixtures/characters'
import { NO_LOOKUPS } from '../fixtures/skills'

// Kulu (80, Demolition Zone) paints a cosmetic per-team zone: tiles are tinted and
// outlined but keep their state, so they stay placeable. The two zones overlap on
// 22/23/24, which both teams paint with the same colors.
const ALLY_ONLY = [18, 19, 20, 21]
const ENEMY_ONLY = [25, 26, 27, 28]
const SHARED = [22, 23, 24]
const ALL_AFFECTED = [...ALLY_ONLY, ...ENEMY_ONLY, ...SHARED]

describe('kulu (Demolition Zone)', () => {
  let grid: Grid
  let skillManager: SkillManager

  beforeEach(() => {
    grid = new Grid()
    skillManager = new SkillManager(NO_LOOKUPS)
  })

  it('paints its zone on activation and clears it on removal, leaving tile state untouched', () => {
    const originalStates = new Map(ALL_AFFECTED.map((id) => [id, grid.getTileById(id).state]))

    expect(executePlaceCharacter(grid, skillManager, 1, KULU, Team.ALLY)).toBe(true)

    for (const id of [...ALLY_ONLY, ...SHARED]) {
      expect(skillManager.getTileColorModifiers().get(id)).toBeDefined()
      expect(skillManager.getTileFillModifiers().get(id)).toBeDefined()
      expect(grid.getTileById(id).state).toBe(originalStates.get(id))
    }

    expect(executeRemoveCharacter(grid, skillManager, 1)).toBe(true)

    for (const id of [...ALLY_ONLY, ...SHARED]) {
      expect(skillManager.getTileColorModifiers().get(id)).toBeUndefined()
      expect(skillManager.getTileFillModifiers().get(id)).toBeUndefined()
    }
  })

  // Clearing the shared tiles with the first zone removed would unpaint the
  // zone still active.
  it('keeps shared tiles painted while the other zone is active', () => {
    executePlaceCharacter(grid, skillManager, 1, KULU, Team.ALLY)
    executePlaceCharacter(grid, skillManager, 45, KULU, Team.ENEMY)

    expect(executeRemoveCharacter(grid, skillManager, 1)).toBe(true)

    for (const id of ALLY_ONLY) expect(skillManager.getTileColorModifiers().get(id)).toBeUndefined()
    for (const id of [...SHARED, ...ENEMY_ONLY]) {
      expect(skillManager.getTileColorModifiers().get(id)).toBeDefined()
    }
  })
})
