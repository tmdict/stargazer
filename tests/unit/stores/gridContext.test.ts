import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'

import { ATTR_PARAGON, ATTR_REFINEMENT } from '@/lib/characters/attributes'
import { getCompanions, repositionCompanions } from '@/lib/characters/companion'
import { BOARD_SIZE } from '@/lib/layout'
import { Team } from '@/lib/types/team'
import { useGameDataStore } from '@/stores/gameData'
import { useGrids } from '@/stores/grids'

/* The closest-target map seeds every namespaced unit's range (companion, synergy
 * copy, phantimal) so it paths with its real reach instead of melee. arena1 has
 * no blocked tiles, and ally 16 sits 3 hexes from both enemies: a unit with them
 * in range goes for 34, the nearer in a straight line, and a melee unit, an equal
 * walk from either, for 37. */
const ALLY_NEAR = 16
const ALLY_FAR = 13
const ENEMY_NEARER = 34
const ENEMY_FARTHER = 37
const ZANIE = 89 // turrets: companionRange 3
const DUMMY = 601 // skill-less
const DUMMY_2 = 602 // skill-less

describe('createGridContext closest-target ranges', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('seeds a companion with its skill range', () => {
    const grids = useGrids()
    grids.setGridCount(1)
    const ctx = grids.active!
    expect(ctx.place(ENEMY_FARTHER, DUMMY, Team.ENEMY)).toBe(true)
    expect(ctx.place(ENEMY_NEARER, DUMMY_2, Team.ENEMY)).toBe(true)
    expect(ctx.place(1, ZANIE, Team.ALLY)).toBe(true)

    // Turrets spawn on random tiles; settle them where the geometry is known.
    const [near, far] = [...getCompanions(ctx.grid, ZANIE, Team.ALLY)]
    repositionCompanions(ctx.grid, Team.ALLY, [
      { companionId: near!, hexId: ALLY_NEAR },
      { companionId: far!, hexId: ALLY_FAR },
    ])

    expect(ctx.closestEnemyMap.get(ALLY_NEAR)).toBe(ENEMY_NEARER)
  })
})

/* Artifact arrows are derived from the slot and the board, so every placement
 * change and slot change must show up without any wiring in the operations. */
describe('createGridContext artifact arrows', () => {
  const ENLIGHTENING = 3 // rearmost ally

  beforeEach(() => {
    setActivePinia(createPinia())
    // A slot holds an artifact id, and its rule is found by the artifact's name.
    useGameDataStore().initializeContentData()
  })

  it('follows the slot and the board', () => {
    const grids = useGrids()
    grids.setGridCount(1)
    const ctx = grids.active!
    const targets = () => ctx.artifactArrows.map((arrow) => arrow.toHex.getId())

    ctx.setArtifact(Team.ALLY, ENLIGHTENING)
    expect(targets()).toEqual([])

    expect(ctx.place(ALLY_NEAR, DUMMY, Team.ALLY)).toBe(true)
    expect(ctx.place(ALLY_FAR, DUMMY_2, Team.ALLY)).toBe(true)
    expect(targets()).toEqual([ALLY_FAR])
    expect(ctx.artifactArrows[0]?.team).toBe(Team.ALLY)

    expect(ctx.move(ALLY_FAR, 12, DUMMY_2)).toBe(true)
    expect(targets()).toEqual([12])

    expect(ctx.remove(12)).toBe(true)
    expect(targets()).toEqual([ALLY_NEAR])

    ctx.removeArtifact(Team.ALLY)
    expect(targets()).toEqual([])
  })
})

/* Paragon levels are keyed by team + character, and a move or swap can change a
 * unit's team (the destination zone decides), so the ctx wrappers must re-key
 * the level; the engine underneath is paragon-agnostic. A drag that skips it
 * leaves the level behind under the old team. arena1 enemy spawns include hex
 * 40. */
describe('createGridContext attr re-keying and clearing', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  const setup = () => {
    const grids = useGrids()
    grids.setGridCount(1)
    return grids.active!
  }

  it('keeps a level on a same-team move', () => {
    const ctx = setup()
    expect(ctx.place(1, DUMMY, Team.ALLY)).toBe(true)
    ctx.setAttr(Team.ALLY, DUMMY, ATTR_PARAGON, 3)

    expect(ctx.move(1, 2, DUMMY)).toBe(true)

    expect(ctx.getAttr(Team.ALLY, DUMMY, ATTR_PARAGON)).toBe(3)
  })

  it('re-keys a level to the destination team on a cross-team move', () => {
    const ctx = setup()
    expect(ctx.place(1, DUMMY, Team.ALLY)).toBe(true)
    ctx.setAttr(Team.ALLY, DUMMY, ATTR_PARAGON, 3)

    expect(ctx.move(1, 40, DUMMY)).toBe(true)

    expect(ctx.getAttr(Team.ENEMY, DUMMY, ATTR_PARAGON)).toBe(3)
    expect(ctx.getAttr(Team.ALLY, DUMMY, ATTR_PARAGON)).toBe(0)
  })

  it('trades levels on a cross-team swap', () => {
    const ctx = setup()
    expect(ctx.place(1, DUMMY, Team.ALLY)).toBe(true)
    expect(ctx.place(40, DUMMY_2, Team.ENEMY)).toBe(true)
    ctx.setAttr(Team.ALLY, DUMMY, ATTR_PARAGON, 2)
    ctx.setAttr(Team.ENEMY, DUMMY_2, ATTR_PARAGON, 4)

    expect(ctx.swap(1, 40)).toBe(true)

    expect(ctx.getAttr(Team.ENEMY, DUMMY, ATTR_PARAGON)).toBe(2)
    expect(ctx.getAttr(Team.ALLY, DUMMY_2, ATTR_PARAGON)).toBe(4)
    expect(ctx.getAttr(Team.ALLY, DUMMY, ATTR_PARAGON)).toBe(0)
    expect(ctx.getAttr(Team.ENEMY, DUMMY_2, ATTR_PARAGON)).toBe(0)
  })

  it('keeps a record only while its hero is on the board', () => {
    const ctx = setup()
    ctx.setAttr(Team.ALLY, DUMMY, ATTR_PARAGON, 3)
    expect(ctx.place(1, DUMMY, Team.ALLY)).toBe(true)
    expect(ctx.getAttr(Team.ALLY, DUMMY, ATTR_PARAGON)).toBe(0)

    ctx.setAttr(Team.ALLY, DUMMY, ATTR_PARAGON, 3)
    expect(ctx.remove(1)).toBe(true)
    expect(ctx.place(1, DUMMY, Team.ALLY)).toBe(true)
    expect(ctx.getAttr(Team.ALLY, DUMMY, ATTR_PARAGON)).toBe(0)

    // Replaced by a drop onto its tile.
    ctx.setAttr(Team.ALLY, DUMMY, ATTR_PARAGON, 3)
    expect(ctx.place(1, DUMMY_2, Team.ALLY)).toBe(true)
    expect(ctx.place(2, DUMMY, Team.ALLY)).toBe(true)
    expect(ctx.getAttr(Team.ALLY, DUMMY, ATTR_PARAGON)).toBe(0)
  })

  it('clearTeam wipes every attr for that team only', () => {
    const ctx = setup()
    expect(ctx.place(1, DUMMY, Team.ALLY)).toBe(true)
    expect(ctx.place(40, DUMMY_2, Team.ENEMY)).toBe(true)
    ctx.setAttr(Team.ALLY, DUMMY, ATTR_PARAGON, 2)
    ctx.setAttr(Team.ALLY, DUMMY, ATTR_REFINEMENT, 3)
    ctx.setAttr(Team.ENEMY, DUMMY_2, ATTR_PARAGON, 4)

    ctx.clearTeam(Team.ALLY)

    expect(ctx.getAttr(Team.ALLY, DUMMY, ATTR_PARAGON)).toBe(0)
    expect(ctx.getAttr(Team.ALLY, DUMMY, ATTR_REFINEMENT)).toBe(0)
    expect(ctx.getAttr(Team.ENEMY, DUMMY_2, ATTR_PARAGON)).toBe(4)
  })
})

/* The tilt draws near rows larger than far ones, which would lower the board in its
 * box (BOARD_SIZE) until the near edge is clipped; the context centers the drawn
 * board instead. */
describe('createGridContext perspective layout', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('centers the tilted board in its box', () => {
    const grids = useGrids()
    grids.setGridCount(1)
    grids.perspective = true
    const ctx = grids.active!
    expect(ctx.layout.tilt).toBeGreaterThan(0)

    const ys = ctx.grid.keys().flatMap((hex) => ctx.layout.polygonCorners(hex).map((c) => c.y))
    const top = Math.min(...ys)
    const bottom = Math.max(...ys)
    expect(top).toBeGreaterThan(0)
    expect(BOARD_SIZE - bottom).toBeCloseTo(top, 6)
  })
})
