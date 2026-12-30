/* Wire-id registry for the binary link codec: small numeric ids for the
 * string-keyed modes, maps and buffs, so links carry integers instead of text.
 *
 * A mode is a board count (variants live in the boards' map ids): the Arena's
 * single board is id 0, and a team mode's id is its board count. A map's id is
 * stable while the map exists; reassigning one that live data still carries
 * would silently re-route those links. Retirement therefore goes through a
 * conversion window: a temporary migration converts the retired id for as long
 * as it lives, and the id returns to the pool when that migration is deleted,
 * as seasonal preset maps rotate with the season and hand their freed ids back.
 * The codec imports this file, so it stays free of dataLoader and Vue: map ids
 * come from maps.ts, which loads only the arena JSON, and board counts are
 * duplicated from TEAM_MODES rather than imported, with the registry contract
 * tests checking them against the real TEAM_MODES data. A buff's id stays
 * with it for good, and the same tests check the table against the buffs'
 * text files.
 */

import { MAPS } from '../maps'
import type { TeamModeKey } from './modes'

export interface WireMode {
  wireId: number
  key: TeamModeKey | 'arena'
  boardCount: number
}

// The Arena page's single board is wire mode 0, a first-class mode on the
// wire rather than a special case.
const WIRE_MODES: readonly WireMode[] = [
  { wireId: 0, key: 'arena', boardCount: 1 },
  { wireId: 1, key: '1v1', boardCount: 1 },
  { wireId: 2, key: '2v2', boardCount: 2 },
  { wireId: 3, key: '3v3', boardCount: 3 },
  { wireId: 4, key: '4v4', boardCount: 4 },
  { wireId: 5, key: '5v5', boardCount: 5 },
]

const MODE_BY_ID = new Map(WIRE_MODES.map((mode) => [mode.wireId, mode]))
const MODE_BY_KEY = new Map<string, WireMode>(WIRE_MODES.map((mode) => [mode.key, mode]))

// Map ids are each arena file's `id` (maps.ts keeps them unique). 0 is
// reserved for "no map": arena boards carry none in links, since their
// serialized tiles are authoritative.
const MAP_KEY_BY_ID = new Map(Object.entries(MAPS).map(([key, map]) => [map.id, key]))

export const wireModeById = (wireId: number): WireMode | undefined => MODE_BY_ID.get(wireId)

export const wireModeByKey = (key: string): WireMode | undefined => MODE_BY_KEY.get(key)

export const mapKeyByWireId = (wireId: number): string | undefined => MAP_KEY_BY_ID.get(wireId)

export const mapWireIdByKey = (key: string): number | undefined => MAPS[key]?.id

// 0 is never a buff's id.
const BUFF_WIRE_IDS: Readonly<Record<string, number>> = {
  'hidden-tile': 1,
  'battle-fervor': 2,
  'swift-shadow': 3,
}

const BUFF_KEY_BY_ID = new Map(Object.entries(BUFF_WIRE_IDS).map(([key, id]) => [id, key]))

export const buffKeyByWireId = (wireId: number): string | undefined => BUFF_KEY_BY_ID.get(wireId)

export const buffWireIdByKey = (key: string): number | undefined => BUFF_WIRE_IDS[key]
