import { ref } from 'vue'
import { defineStore } from 'pinia'

import { useArenaPick } from '@/composables/useArenaPick'
import { buffsAt, withBuffAt } from '@/lib/mapModeLists'
import { getTeamFromTileState, State } from '@/lib/types/state'
import { useCharacterStore } from './character'
import { useGridStore } from './grid'
import { useGrids } from './grids'

// What a press on a tile paints: a tile state, or a buff (null takes them off).
export type MapBrush = { state: State } | { buff: string | null }

export const useMapEditorStore = defineStore('mapEditor', () => {
  const gridStore = useGridStore()
  const characterStore = useCharacterStore()
  const grids = useGrids()
  const arenaPick = useArenaPick()

  const brush = ref<MapBrush>({ state: State.DEFAULT })

  // An edited board is no mode's map, so it stops reading its buffs from the
  // mode's list and keeps them as its own.
  const keepingBuffs = (change: () => void): void => {
    const board = grids.active!
    const buffs = board.buffs
    change()
    arenaPick.drop()
    board.setBuffs(buffs)
  }

  // An occupant is removed first (its team could change under it). The refresh
  // at the end is for terrain-aware skill paint (zone membership, blocked
  // tiles), which a tile edit never recomputes on its own.
  const setHexState = (hexId: number, state: State): void => {
    if (gridStore.getTile(hexId).state === state) return
    keepingBuffs(() => {
      const tile = gridStore.getTile(hexId)
      if (tile.state === State.OCCUPIED_ALLY || tile.state === State.OCCUPIED_ENEMY) {
        characterStore.removeCharacterFromHex(hexId)
      }
      gridStore.setState(gridStore.getHexById(hexId), state)
      gridStore.refreshSkills()
    })
  }

  // A press that changes nothing is no edit, here as for a tile state, so a
  // board on a mode's map stays that map: a tile already as asked, or a buff
  // for a tile no hero can stand on.
  const setHexBuff = (hexId: number, buff: string | null): void => {
    const board = grids.active!
    const deployment = getTeamFromTileState(gridStore.getTile(hexId).state) !== null
    const held = buffsAt(board.buffs, hexId)
    if (buff === null ? !held.length : held.includes(buff) || !deployment) return
    const buffs = withBuffAt(board.buffs, hexId, buff)
    arenaPick.drop()
    board.setBuffs(buffs)
  }

  const paint = (hexId: number): void => {
    const picked = brush.value
    if ('state' in picked) setHexState(hexId, picked.state)
    else setHexBuff(hexId, picked.buff)
  }

  const resetAllHexesToState = (state: State): void =>
    keepingBuffs(() => {
      characterStore.clearAllCharacters()
      gridStore.resetAllTiles(state)
    })

  const resetToCurrentMap = () => {
    const mapConfig = gridStore.getCurrentMapConfig()
    if (!mapConfig) return

    resetAllHexesToState(State.DEFAULT)
    mapConfig.grid.forEach((mapState) => {
      mapState.hex.forEach((hexId) => {
        gridStore.setState(gridStore.getHexById(hexId), mapState.type)
      })
    })
    grids.active!.setBuffs([])
  }

  return {
    brush,
    paint,
    resetAllHexesToState,
    resetToCurrentMap,
  }
})
