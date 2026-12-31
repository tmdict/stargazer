/* The mode map lists: each mode's boards in order, with their buffs and their
 * effect. A mode that plays one map on every board lists it once. */

import modeMapLists from '@/data/maps.json'
import { fileStem } from '@/utils/fileStem'
import { configTiles, MAPS, presetLayout, type MapLayout } from './maps'
import { buffWireIdByKey } from './teams/wire'
import { Team } from './types/team'

// A buff on a mode's board: the tiles it sits on, and the name of its text's
// file under src/locales/buff/.
export interface TileBuff {
  id: string
  tiles: readonly number[]
}

// One board of a mode, in the order the mode plays them.
interface ModeBoard {
  map: string
  buffs?: readonly TileBuff[]
  // The effect on the whole board, by the name of its text (mapEffects.ts).
  effect?: string
}

export type ModeListKey = keyof typeof modeMapLists

const BUFF_TEXTS = new Set(
  Object.keys(import.meta.glob('@/locales/buff/*.json', { eager: true })).map(fileStem),
)

// The one buff that makes its hero no stronger: it only keeps the hero out of
// the other player's sight until the battle starts. A tile holds one of the
// other buffs at most, and can be hidden as well.
export const HIDDEN_TILE = 'hidden-tile'

const canShareTile = (one: string, other: string): boolean =>
  (one === HIDDEN_TILE) !== (other === HIDDEN_TILE)

/* A board is found by its mode and map alone (the Arena's map pick keeps
 * no board number), so a map is on a mode's list at most once. A buff sits on
 * deployment tiles, where a hero can stand. */
export function checkModeBoards(mode: string, boards: readonly ModeBoard[]): readonly ModeBoard[] {
  const listed = new Set<string>()
  for (const { map, buffs = [] } of boards) {
    const config = MAPS[map]
    if (!config) throw new Error(`Mode ${mode}: no map ${map}`)
    const deployment = new Set([
      ...configTiles(config, Team.ALLY),
      ...configTiles(config, Team.ENEMY),
    ])
    if (listed.has(map)) throw new Error(`Mode ${mode}: map ${map} is listed twice`)
    listed.add(map)
    const hidden = new Set<number>()
    const buffed = new Set<number>()
    for (const { id, tiles } of buffs) {
      const taken = id === HIDDEN_TILE ? hidden : buffed
      if (!BUFF_TEXTS.has(id)) throw new Error(`Mode ${mode}, map ${map}: no text for buff ${id}`)
      if (!tiles.length) throw new Error(`Mode ${mode}, map ${map}: buff ${id} has no tiles`)
      for (const hex of tiles) {
        if (!deployment.has(hex)) {
          throw new Error(`Mode ${mode}, map ${map}: buff tile ${hex} is not an ally or enemy tile`)
        }
        if (taken.has(hex)) {
          throw new Error(`Mode ${mode}, map ${map}: tile ${hex} has two buffs`)
        }
        taken.add(hex)
      }
    }
  }
  return boards
}

function loadModeLists(): Record<ModeListKey, readonly ModeBoard[]> {
  const lists: Record<ModeListKey, readonly ModeBoard[]> = modeMapLists
  for (const [mode, boards] of Object.entries(lists)) checkModeBoards(mode, boards)
  return lists
}

// Each mode's boards in board order, under the key of its Teams page variant.
export const MODE_BOARDS = loadModeLists()

export const isModeListKey = (key: unknown): key is ModeListKey =>
  typeof key === 'string' && Object.hasOwn(MODE_BOARDS, key)

const modeBoard = (mode: ModeListKey, mapKey: string): ModeBoard | undefined =>
  MODE_BOARDS[mode].find((board) => board.map === mapKey)

// The buffs a map carries on a mode's list; none for a map off it.
export const modeBuffs = (mode: ModeListKey, mapKey: string): readonly TileBuff[] =>
  modeBoard(mode, mapKey)?.buffs ?? []

// The effect a map has on a mode's list, if any.
export const modeEffect = (mode: ModeListKey, mapKey: string): string | undefined =>
  modeBoard(mode, mapKey)?.effect

// The tiles a hero is stronger on, as a layout holds them for the placement
// engine, which counts a hero on one in the formation's favour.
export const buffTilesOf = (buffs: readonly TileBuff[]): number[] =>
  buffs.filter(({ id }) => id !== HIDDEN_TILE).flatMap(({ tiles }) => tiles)

// A tile's buffs, always in the same order, however the board came by them.
export const buffsAt = (buffs: readonly TileBuff[], hexId: number): string[] =>
  BUFF_IDS.filter((id) => buffs.some((buff) => buff.id === id && buff.tiles.includes(hexId)))

// The buffs left on the tiles `keeps` passes; a buff left with no tile goes.
export const buffsOn = (
  buffs: readonly TileBuff[],
  keeps: (hexId: number, id: string) => boolean,
): TileBuff[] =>
  buffs
    .map(({ id, tiles }) => ({ id, tiles: tiles.filter((hexId) => keeps(hexId, id)) }))
    .filter(({ tiles }) => tiles.length > 0)

// The buffs with buff `id` put on one tile, in place of the one it cannot share
// the tile with, or with every buff taken off the tile for null.
export const withBuffAt = (
  buffs: readonly TileBuff[],
  hexId: number,
  id: string | null,
): TileBuff[] => {
  const rest = buffsOn(
    buffs,
    (tile, held) => tile !== hexId || (id !== null && canShareTile(held, id)),
  )
  if (id === null) return rest
  const held = rest.find((buff) => buff.id === id)
  if (!held) return [...rest, { id, tiles: [hexId] }]
  return rest.map((buff) => (buff === held ? { id, tiles: [...buff.tiles, hexId] } : buff))
}

// Every buff, in the order of the ids links give them.
export const BUFF_IDS: readonly string[] = [...BUFF_TEXTS].sort(
  (one, other) => buffWireIdByKey(one)! - buffWireIdByKey(other)!,
)

// A preset as a board of a mode stands on it, with the buff tiles it has on
// that mode's list.
export const modeLayout = (mode: ModeListKey, key: string): MapLayout | undefined =>
  presetLayout(key, buffTilesOf(modeBuffs(mode, key)))
