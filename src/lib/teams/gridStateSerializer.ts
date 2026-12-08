import {
  attrRowsFor,
  compareAttrRows,
  type AttrRecord,
  type AttrRow,
} from '@/lib/characters/attributes'
import { isBaseHeroId } from '@/lib/characters/character'
import { inPhantimalBand, isPhantimalId, phantimalBandLocal } from '@/lib/characters/phantimal'
import { inSynergyBand } from '@/lib/characters/synergy'
import { decomposeUnitId } from '@/lib/characters/unitBand'
import { COMPANION_ID_OFFSET, PHANTIMAL_ID_OFFSET } from '@/lib/characters/unitIds'
import { type GridTile } from '@/lib/grid'
import type { TileBuff } from '@/lib/mapModeLists'
import { CURRENT_SEASON } from '@/lib/seasonal'
import { buffKeyByWireId, buffWireIdByKey } from '@/lib/teams/wire'
import { State } from '@/lib/types/state'
import { Team } from '@/lib/types/team'

/* One board's content sections, carried by both codecs (binary links and JSON interchange). */
export interface GridState {
  t?: number[][] // tiles: [hexId, state] (only non-default states)
  c?: number[][] // characters: [hexId, characterId, team]
  a?: (number | null)[] // artifacts: [ally, enemy] (only if at least one set)
  s?: number[][] // seasonal units (phantimals): [hexId, localUnitId, team] (kept out of c, ids 100000+ don't fit the character field; locals mirror y: phantimal = L, its companion = N*10000+L)
  y?: number[][] // synergy-band units, hero plus its companions: [hexId, localUnitId, team] (locals reuse c's id space: hero = base id, companion = N*10000+base)
  u?: number[][] // hero upgrade attrs (lib/characters/attributes): [team, characterId, attrId, value], sorted, non-default only
  d?: number // display flags: bit-packed (wrap, showSkills, showPerspective, inverted, teamView)
  b?: number[][] // buff tiles: [hexId, buffId], in tile order (the Arena board alone; binary codec only)
}

/* What a unit row's id (the second field of a c, s or y row) names. The three
 * sections share one local id space: a main unit below the companion offset
 * (heroes, placeholders, a phantimal's own local id), a companion as
 * N * 10000 + its main's id, and nothing at or above the phantimal band. An
 * illegal id is crafted input, since the JSON codec has no validation pass: a
 * reader that kept one would match it to a main by its remainder (200050 %
 * 10000 names hero 50) or place a unit past the phantimal and synergy gates. */
export type UnitRowKind = 'main' | 'companion' | 'illegal'

export function unitRowKind(localId: number): UnitRowKind {
  if (localId >= PHANTIMAL_ID_OFFSET) return 'illegal'
  return localId >= COMPANION_ID_OFFSET ? 'companion' : 'main'
}

/* The Arena board as its link and autosave hold it: both always carry the display flags. */
export type ArenaState = GridState & { d: number }

/* The user-facing display toggles carried in the URL's bit-packed `d` field */
export interface DisplayFlags {
  showPerspective?: boolean
  showSkills?: boolean
  teamView?: boolean
  inverted?: boolean
  // Modes of four or five boards only: the two-row "wrap" boards layout (vs
  // one row). The Arena never sets it.
  wrap?: boolean
}

/* A board's buffs as `b` rows and back. A buff without a wire id, or a row
 * whose id names no buff, is left out, and a tile's first row is its buff. */
const buffRows = (buffs: readonly TileBuff[]): number[][] =>
  buffs
    .flatMap(({ id, tiles }) => {
      const buffId = buffWireIdByKey(id)
      return buffId === undefined ? [] : tiles.map((hexId) => [hexId, buffId])
    })
    .sort((one, other) => one[0]! - other[0]!)

export const buffsFromRows = (rows: readonly number[][]): TileBuff[] => {
  const tilesById = new Map<string, number[]>()
  const buffed = new Set<number>()
  for (const [hexId, buffId] of rows) {
    const id = buffId === undefined ? undefined : buffKeyByWireId(buffId)
    if (hexId === undefined || id === undefined || buffed.has(hexId)) continue
    buffed.add(hexId)
    tilesById.set(id, [...(tilesById.get(id) ?? []), hexId])
  }
  return [...tilesById].map(([id, tiles]) => ({ id, tiles }))
}

export function serializeGridState(
  allTiles: readonly GridTile[],
  allyArtifact: number | null,
  enemyArtifact: number | null,
  displayFlags: DisplayFlags,
  getAttrs?: (team: Team, characterId: number) => AttrRecord,
  buffs?: readonly TileBuff[],
): ArenaState
export function serializeGridState(
  allTiles: readonly GridTile[],
  allyArtifact: number | null,
  enemyArtifact: number | null,
  displayFlags?: undefined,
  getAttrs?: (team: Team, characterId: number) => AttrRecord,
): GridState
export function serializeGridState(
  allTiles: readonly GridTile[],
  allyArtifact: number | null,
  enemyArtifact: number | null,
  displayFlags?: DisplayFlags,
  getAttrs?: (team: Team, characterId: number) => AttrRecord,
  buffs: readonly TileBuff[] = [],
): GridState {
  const state: GridState = {}

  // Compact format [hexId, state], keeping only non-default tiles. Skills never
  // mutate tile state, so the live state is already the bare map.
  const nonDefaultTiles = allTiles
    .map((tile) => [tile.hex.getId(), tile.state])
    .filter((tile) => tile[1] !== State.DEFAULT)

  if (nonDefaultTiles.length > 0) {
    state.t = nonDefaultTiles
  }

  // Phantimals and synergy-band units are serialized separately so the character
  // section keeps its compact 16-bit id field.
  const characters = allTiles
    .filter(
      (tile) =>
        tile.characterId &&
        tile.team !== undefined &&
        !inPhantimalBand(tile.characterId) &&
        !inSynergyBand(tile.characterId),
    )
    .map((tile) => [tile.hex.getId(), tile.characterId!, tile.team!])

  if (characters.length > 0) {
    state.c = characters
  }

  // Synergy-band units, stored by their local id (offset stripped). The local
  // space mirrors c's, so restore can reuse the same main/companion split.
  const synergyUnits = allTiles
    .filter(
      (tile) =>
        tile.characterId !== undefined &&
        tile.team !== undefined &&
        inSynergyBand(tile.characterId),
    )
    .map((tile) => [tile.hex.getId(), decomposeUnitId(tile.characterId!).localId, tile.team!])

  if (synergyUnits.length > 0) {
    state.y = synergyUnits
  }

  // Phantimal-band units, stored band-local (offset stripped): the phantimal
  // as L, a companion it spawned as N * 10000 + L, mirroring y. Phantimals
  // lead, matching the binary decoder's section order, so a link round-trips
  // to the same rows.
  const phantimals = allTiles
    .filter(
      (tile) =>
        tile.characterId !== undefined &&
        tile.team !== undefined &&
        inPhantimalBand(tile.characterId),
    )
    .sort((a, b) => Number(!isPhantimalId(a.characterId!)) - Number(!isPhantimalId(b.characterId!)))
    .map((tile) => [tile.hex.getId(), phantimalBandLocal(tile.characterId!), tile.team!])

  if (phantimals.length > 0) {
    state.s = phantimals
  }

  // Upgrade attrs keyed by team + character; only base heroes carry them and
  // only non-default values are emitted, sorted so equal content is byte-equal.
  if (getAttrs) {
    const rows: AttrRow[] = []
    for (const tile of allTiles) {
      if (tile.characterId === undefined || tile.team === undefined) continue
      if (!isBaseHeroId(tile.characterId)) continue
      rows.push(...attrRowsFor(tile.team, tile.characterId, getAttrs(tile.team, tile.characterId)))
    }
    if (rows.length > 0) {
      state.u = rows.sort(compareAttrRows)
    }
  }

  // Convert artifacts to compact format: [ally, enemy]
  // Only include if at least one artifact is set
  if (allyArtifact !== null || enemyArtifact !== null) {
    state.a = [allyArtifact, enemyArtifact]
  }

  // Always include display flags even if 0 (all false)
  if (displayFlags) {
    state.d = packDisplayFlags(displayFlags)
  }

  const b = buffRows(buffs)
  if (b.length > 0) {
    state.b = b
  }

  return state
}

/* Pack the display toggles into one number, in the Teams control-row order.
 * Bit 0: wrap, 1: showSkills, 2: showPerspective (!Flat), 3: inverted,
 * 4: teamView */
export function packDisplayFlags(flags: DisplayFlags): number {
  let packed = 0
  if (flags.wrap) packed |= 1 << 0
  if (flags.showSkills) packed |= 1 << 1
  if (flags.showPerspective) packed |= 1 << 2
  if (flags.inverted) packed |= 1 << 3
  if (flags.teamView) packed |= 1 << 4
  return packed
}

/* One board's GridState plus its map key, so a restore can rebuild the board on
 * the map it was configured with. Note `t` is not edits-only: it carries every
 * non-default tile including the map's baseline available hexes, because restore
 * resets all tiles to DEFAULT and replays `t`; `m` mainly keeps currentMap honest
 * for UI highlight and re-serialization. */
export type BoardState = GridState & { m?: string }

/* Every board-level key that carries team content, in the serializer's emission
 * order. Canonical saved-team data (lib/teams/savedTeam) rebuilds boards from
 * exactly this list, so a new GridState section must be registered here too or
 * saved teams would silently drop it; the serializer contract test pins the
 * two together. The unit-bearing sections are also read directly by
 * lib/teams/preview.ts (thumbnails) and lib/teams/sideLoad.ts (the one-sided
 * rule), so a new unit section must be handled there as well. `d` is
 * deliberately absent: it is viewer state, not content. So is `b`: a saved
 * team's boards take their buffs from their mode's map list. */
export const BOARD_CONTENT_KEYS = ['t', 'c', 's', 'y', 'u', 'a', 'm'] as const

/* Multi-board state (Teams page): one BoardState per board, the active board,
 * the global display flags, and the team mode the boards belong to. `mode` is
 * always written by the serializer but optional on decode (a payload without
 * one, hand-crafted or predating the field, gets it from the board count at
 * canonicalization; see resolveTeamMode in lib/teams/modes.ts). */
export interface MultiGridState {
  boards: BoardState[]
  active?: number
  d?: number
  mode?: string
  // The content pool the snapshot was built from (lib/seasonal.ts). Always
  // written by the serializer; absent means no provenance (a pre-field or
  // hand-crafted payload), which readers treat as current-pool content.
  season?: number
}

export interface BoardInput {
  tiles: readonly GridTile[]
  allyArtifact: number | null
  enemyArtifact: number | null
  map: string
  getAttrs?: (team: Team, characterId: number) => AttrRecord
}

export function serializeMultiGridState(
  boards: BoardInput[],
  activeId: number,
  displayFlags?: DisplayFlags,
  mode?: string,
): MultiGridState {
  const state: MultiGridState = {
    boards: boards.map((b) => ({
      ...serializeGridState(b.tiles, b.allyArtifact, b.enemyArtifact, undefined, b.getAttrs),
      m: b.map,
    })),
  }
  if (activeId) state.active = activeId
  if (displayFlags) state.d = packDisplayFlags(displayFlags)
  if (mode) state.mode = mode
  state.season = CURRENT_SEASON
  return state
}

export function unpackDisplayFlags(packed: number): Required<DisplayFlags> {
  return {
    wrap: !!(packed & (1 << 0)),
    showSkills: !!(packed & (1 << 1)),
    showPerspective: !!(packed & (1 << 2)),
    inverted: !!(packed & (1 << 3)),
    teamView: !!(packed & (1 << 4)),
  }
}
