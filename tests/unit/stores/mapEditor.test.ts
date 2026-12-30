import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'

import { buffsAt } from '@/lib/mapModeLists'
import { State } from '@/lib/types/state'
import { Team } from '@/lib/types/team'
import { useGrids } from '@/stores/grids'
import { useMapEditorStore, type MapBrush } from '@/stores/mapEditor'
import { ENEMY_A, EVIE } from '../fixtures/characters'

const paint = (hexId: number, brush: MapBrush): void => {
  const editor = useMapEditorStore()
  editor.brush = brush
  editor.paint(hexId)
}

/**
 * Evie outlines the enemy-zone tiles around her mirror cell, so her paint
 * depends on tile states: it must follow a map edit, not wait for the next
 * placement to recompute the skills.
 */
describe('mapEditor tile brushes', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  const outlinedEnemyTile = (): number => {
    const ctx = useGrids().active!
    expect(ctx.place(5, EVIE, Team.ALLY)).toBe(true)
    const painted = ctx.grid
      .getAllTiles()
      .find(
        (tile) =>
          tile.state === State.AVAILABLE_ENEMY && ctx.getTileColorModifier(tile.hex.getId()),
      )
    expect(painted).toBeDefined()
    return painted!.hex.getId()
  }

  it('refreshes terrain-dependent skill paint after the tile edit, not only the occupant removal', () => {
    const ctx = useGrids().active!
    const hexId = outlinedEnemyTile()
    expect(ctx.place(hexId, ENEMY_A, Team.ENEMY)).toBe(true)

    paint(hexId, { state: State.BLOCKED })
    expect(ctx.grid.getTileById(hexId).characterId).toBeUndefined()
    expect(ctx.getTileColorModifier(hexId)).toBeUndefined()

    paint(hexId, { state: State.AVAILABLE_ENEMY })
    expect(ctx.getTileColorModifier(hexId)).toBeDefined()
  })
})

// Guild Duel's third board: Battle Fervor on tiles 3 and 43, Swift Shadow on
// 17 and 29.
describe('mapEditor buffs', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  const pickedBoard = () => {
    const grids = useGrids()
    const ctx = grids.active!
    grids.moveToMap(ctx, 'preset-sr8')
    grids.arenaPick = { mode: 'gd', map: 'preset-sr8' }
    expect(ctx.buffTiles).toEqual([3, 43, 17, 29])
    return ctx
  }

  it("keeps a mode map's buffs on the board once an edit makes it a plain map", () => {
    const ctx = pickedBoard()
    const open = ctx.grid.getAllTiles().find((tile) => tile.state === State.DEFAULT)!

    paint(open.hex.getId(), { state: State.BLOCKED })
    expect(useGrids().arenaPick).toBeNull()
    expect(ctx.buffTiles).toEqual([3, 43, 17, 29])

    // A tile that is no longer a deployment tile loses its buff.
    paint(3, { state: State.BLOCKED })
    expect(ctx.buffTiles).toEqual([43, 17, 29])
  })

  it('moves a tile to the brush\'s buff, and off it with the "no buff" brush', () => {
    const ctx = pickedBoard()

    paint(3, { buff: 'swift-shadow' })
    expect(ctx.buffs).toEqual([
      { id: 'battle-fervor', tiles: [43] },
      { id: 'swift-shadow', tiles: [17, 29, 3] },
    ])

    paint(3, { buff: null })
    expect(ctx.buffTiles).toEqual([43, 17, 29])
  })

  it('hides a tile beside its buff, and replaces that buff alone', () => {
    const ctx = pickedBoard()

    paint(3, { buff: 'hidden-tile' })
    expect(buffsAt(ctx.buffs, 3)).toEqual(['hidden-tile', 'battle-fervor'])
    // The placement engine counts the tile once, for the buff.
    expect(ctx.buffTiles).toEqual([3, 43, 17, 29])

    paint(3, { buff: 'swift-shadow' })
    expect(buffsAt(ctx.buffs, 3)).toEqual(['hidden-tile', 'swift-shadow'])

    paint(3, { buff: null })
    expect(buffsAt(ctx.buffs, 3)).toEqual([])
  })

  it('leaves the board a mode map when a press changes nothing', () => {
    const ctx = pickedBoard()
    const open = ctx.grid.getAllTiles().find((tile) => tile.state === State.DEFAULT)!

    paint(3, { buff: 'battle-fervor' })
    paint(open.hex.getId(), { buff: 'swift-shadow' })
    paint(open.hex.getId(), { state: State.DEFAULT })
    expect(useGrids().arenaPick).toEqual({ mode: 'gd', map: 'preset-sr8' })
  })

  it('takes every buff off the board on a reset to its map', () => {
    const ctx = pickedBoard()

    useMapEditorStore().resetToCurrentMap()
    expect(ctx.buffTiles).toEqual([])
  })
})
