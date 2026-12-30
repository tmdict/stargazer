import {
  ATTR_PARAGON,
  ATTR_REFINEMENT,
  attrMin,
  collapseAttrRows,
  isKnownAttrId,
  LINK_PARAGON_BELOW,
  LINK_REFINEMENT_BELOW,
  type AttrRow,
} from '@/lib/characters/attributes'
import { joinPhantimalBandLocal, splitPhantimalBandLocal } from '@/lib/characters/phantimal'
import {
  buffKeyByWireId,
  mapKeyByWireId,
  mapWireIdByKey,
  wireModeById,
  wireModeByKey,
} from '@/lib/teams/wire'
import { BitReader, BitWriter, inRange } from './bitCodec'
import type { BoardState, GridState } from './gridStateSerializer'

/**
 * Binary link codec: one compact format for every share link — the Arena is
 * simply wire mode 0 with one board. Storage and export files use the JSON
 * encoding instead (codec.ts); the only binary value at rest is the
 * arena autosave, by owner decision.
 *
 * Format (bit-sequential, LSB-first per BitWriter):
 *
 * Envelope (14 bits):
 * - Mode id (3 bits): wire registry (lib/teams/wire.ts); board count derives
 *   from the mode, so no count field exists.
 * - Active board (3 bits): 0-based.
 * - Display flags (8 bits): the packDisplayFlags byte (wrap, skills,
 *   perspective, inverted, teamView; 3 spare).
 *
 * Each board (14-bit header, then its sections):
 * - Map id (6 bits): wire registry; 0 = none (arena boards, whose serialized
 *   tiles are authoritative).
 * - Section bitmap (8 bits): bit 0 tiles · 1 characters · 2 artifacts ·
 *   3 phantimals · 4 synergy · 5 upgrades · 6 phantimal companions · 7 buff
 *   tiles. Sections are written in bit order.
 *
 * Sections:
 * - tiles:      count (6) + 9 bits/entry  — hexId 6 · state 3
 * - characters: count (6) + 23 bits/entry — hexId 6 · characterId 16 · team 1
 * - artifacts:  12 bits, no count         — ally 6 · enemy 6 (0 = none)
 * - phantimals: count (4) + 11 bits/entry — hexId 6 · local id 4 · team 1
 * - synergy:    count (4) + 23 bits/entry — hexId 6 · local id 16 · team 1
 * - upgrades:   count (6) + 27 bits/entry — team 1 · characterId 16 (0 =
 *   team-scope sentinel) · attrId 6 · value 4. A paragon or refinement below
 *   zero goes under its link-only id (4 or 5) as how far below, 1 to 12 or 1
 *   to 5; a version without those ids skips the row and reads 0.
 * - phantimal companions: count (4) + 13 bits/entry: hexId 6 · owner local
 *   id 4 · companion index N 2 · team 1
 * - buff tiles: count (6) + 12 bits/entry: hexId 6 · buff id 6 (wire
 *   registry), one entry for each buff of a tile. The Arena board alone carries
 *   them: a team mode's boards take their buffs from the mode's map list.
 *
 * GridState keeps phantimal companions in `s` as band-local values
 * (N * 10000 + L); the encoder splits them into their own section and the
 * decoder merges them back, so the phantimal entry layout stays fixed and a
 * payload without companions leaves bit 6 unset.
 *
 * The 16-bit character field also carries companion ids (N * 10000 + base,
 * see characters/unitIds.ts), which caps companion index N at 6 for base ids
 * below 5536.
 *
 * Decoding is STRICT — a payload either is a link this encoder could have
 * produced, or it rejects. An unknown mode or map rejects;
 * an arena-mode board carrying a map id rejects (arena boards never encode
 * one), as do a team mode's board carrying buff tiles and a buff id the
 * registry lacks; a counted section with a zero count rejects (validation
 * never emits empty sections); and the entire input must be consumed with only zero
 * padding bits remaining. Together these make another format's bytes, such
 * as a link from a retired format, practically impossible to misread as a
 * valid link. Near-empty payloads especially need the arena-map and
 * zero-count rules, since a minimal parse can fit inside just a few foreign
 * bytes. No version field, deliberately: the app and its links deploy
 * together, links are expendable, and only the arena autosave outlives a
 * deploy (converted by a temporary migration per format change).
 */

const MODE_BITS = 3
const ACTIVE_BITS = 3
const DISPLAY_FLAGS_BITS = 8
const MAP_ID_BITS = 6
const SECTION_BITMAP_BITS = 8

const HEX_ID_BITS = 6 // Supports hex IDs 0-63
const TILE_STATE_BITS = 3 // Supports states 0-7
const TEAM_BITS = 1 // Supports 2 teams
const CHARACTER_ID_BITS = 16 // Supports IDs 0-65535 (covers companion IDs, see format note)
const MAX_CHARACTER_ID = (1 << CHARACTER_ID_BITS) - 1 // 65535
const ARTIFACT_BITS = 6 // Supports artifact IDs 0-63 (0 = null)
const MAX_ARTIFACT_ID = (1 << ARTIFACT_BITS) - 1 // 63
const PHANTIMAL_ID_BITS = 4 // Supports local phantimal IDs 1-15
const MAX_PHANTIMAL_ID = (1 << PHANTIMAL_ID_BITS) - 1 // 15
const COMPANION_INDEX_BITS = 2 // Supports phantimal companion index N 1-3
const MAX_COMPANION_INDEX = (1 << COMPANION_INDEX_BITS) - 1 // 3
const TILE_COUNT_BITS = 6 // A 45-hex board keeps every count under 63
const MAX_TILE_COUNT = (1 << TILE_COUNT_BITS) - 1 // 63
const CHARACTER_COUNT_BITS = 6
const MAX_CHARACTER_COUNT = (1 << CHARACTER_COUNT_BITS) - 1 // 63
const PHANTIMAL_COUNT_BITS = 4
const MAX_PHANTIMAL_COUNT = (1 << PHANTIMAL_COUNT_BITS) - 1 // 15
const SYNERGY_COUNT_BITS = 4
const MAX_SYNERGY_COUNT = (1 << SYNERGY_COUNT_BITS) - 1 // 15
const UPGRADE_COUNT_BITS = 6
const MAX_UPGRADE_COUNT = (1 << UPGRADE_COUNT_BITS) - 1 // 63
const ATTR_ID_BITS = 6 // Supports attrIds 1-63
const ATTR_VALUE_BITS = 4 // Supports values 0-15; registry maxes must fit
const MAX_ATTR_VALUE = (1 << ATTR_VALUE_BITS) - 1
const BUFF_ID_BITS = 6 // Supports buff ids 1-63
const BUFF_COUNT_BITS = 6
const MAX_BUFF_COUNT = (1 << BUFF_COUNT_BITS) - 1 // 63
// The one number a buff row's order goes by: its tile, then its buff.
const buffRowRank = ([hexId, buffId]: readonly number[]): number =>
  (hexId! << BUFF_ID_BITS) | buffId!

const SECTION_TILES = 0x01
const SECTION_CHARACTERS = 0x02
const SECTION_ARTIFACTS = 0x04
const SECTION_PHANTIMALS = 0x08
const SECTION_SYNERGY = 0x10
const SECTION_UPGRADES = 0x20
const SECTION_PHANTIMAL_COMPANIONS = 0x40
const SECTION_BUFFS = 0x80

/* A decoded (or encodable) link: the envelope plus one content board per the
 * mode's board count. `mode` is the wire registry key — 'arena' or a team
 * mode key; boards carry no `d` (the envelope owns the display flags). */
export interface BinaryLinkState {
  mode: string
  active: number
  d: number
  boards: BoardState[]
}

interface BinaryLinkInput {
  mode: string
  active?: number
  d: number
  boards: BoardState[]
}

const isTeam = (value: unknown): boolean => value === 1 || value === 2

// A phantimal (L) or one of its companions (N * 10000 + L).
const isPhantimalBandLocal = (value: unknown): boolean => {
  if (typeof value !== 'number') return false
  const { ownerLocal, index } = splitPhantimalBandLocal(value)
  return inRange(index, 0, MAX_COMPANION_INDEX) && inRange(ownerLocal, 1, MAX_PHANTIMAL_ID)
}

/* Filter a state down to entries the bit fields can carry exactly. Invalid
 * entries drop with a warning (never a throw), each list is capped at its
 * count field's maximum so the encoded count can't wrap, and an emptied
 * section is omitted entirely, since the decoder rejects a zero count. */
function validateGridState(state: GridState): GridState {
  if (!state || typeof state !== 'object' || Array.isArray(state)) {
    return {}
  }

  const validated: GridState = {}

  const filterRows = (
    rows: number[][],
    label: string,
    max: number,
    isValid: (entry: number[]) => boolean,
  ): number[][] | undefined => {
    let valid = rows.filter((entry) => {
      if (isValid(entry)) return true
      console.warn(`Invalid ${label} entry:`, entry)
      return false
    })
    if (valid.length > max) {
      console.warn(`Too many ${label} entries (${valid.length}), keeping first ${max}`)
      valid = valid.slice(0, max)
    }
    return valid.length > 0 ? valid : undefined
  }

  if (state.t && Array.isArray(state.t)) {
    const t = filterRows(
      state.t,
      'tile',
      MAX_TILE_COUNT,
      ([hexId, tileState]) => inRange(hexId, 1, 63) && inRange(tileState, 0, 7),
    )
    if (t) validated.t = t
  }

  if (state.c && Array.isArray(state.c)) {
    const c = filterRows(
      state.c,
      'character',
      MAX_CHARACTER_COUNT,
      ([hexId, charId, team]) =>
        inRange(hexId, 1, 63) && inRange(charId, 1, MAX_CHARACTER_ID) && isTeam(team),
    )
    if (c) validated.c = c
  }

  // An out-of-range artifact id becomes null rather than dropping the pair,
  // so the other side's artifact survives.
  if (state.a && Array.isArray(state.a) && state.a.length === 2) {
    validated.a = state.a.map((id) => {
      if (id == null) return null
      if (Number.isInteger(id) && id > 0 && id <= MAX_ARTIFACT_ID) return id
      console.warn(`Invalid artifact ID ${id} (valid: 1-${MAX_ARTIFACT_ID}), dropping`)
      return null
    })
  }

  // Capped at one section's count: phantimals plus companions stay far below
  // it, and neither split section can then wrap.
  if (state.s && Array.isArray(state.s)) {
    const s = filterRows(
      state.s,
      'phantimal',
      MAX_PHANTIMAL_COUNT,
      ([hexId, localId, team]) =>
        inRange(hexId, 1, 63) && isPhantimalBandLocal(localId) && isTeam(team),
    )
    if (s) validated.s = s
  }

  if (state.y && Array.isArray(state.y)) {
    const y = filterRows(
      state.y,
      'synergy',
      MAX_SYNERGY_COUNT,
      ([hexId, localId, team]) =>
        inRange(hexId, 1, 63) && inRange(localId, 1, MAX_CHARACTER_ID) && isTeam(team),
    )
    if (y) validated.y = y
  }

  // Upgrade rows dedupe last-wins with defaults dropped (charId 0 is the
  // team-scope sentinel; values clamp to the attr's range for that hero rather
  // than dropping), so a crafted link carrying duplicate or zero rows can't
  // burn the 63-row cap or persist junk through the arena autosave's
  // decode/re-encode.
  if (state.u && Array.isArray(state.u)) {
    const rows: AttrRow[] = []
    for (const entry of state.u) {
      const [team, charId, attrId] = entry
      if (
        !isTeam(team) ||
        !inRange(charId, 0, MAX_CHARACTER_ID) ||
        attrId == null ||
        !isKnownAttrId(attrId)
      ) {
        console.warn('Invalid upgrade entry:', entry)
        continue
      }
      rows.push([team, charId, attrId, entry[3] ?? 0] as AttrRow)
    }
    let validUpgrades = collapseAttrRows(rows)
    if (validUpgrades.length > MAX_UPGRADE_COUNT) {
      console.warn(
        `Too many upgrade entries (${validUpgrades.length}), keeping first ${MAX_UPGRADE_COUNT}`,
      )
      validUpgrades = validUpgrades.slice(0, MAX_UPGRADE_COUNT)
    }
    if (validUpgrades.length > 0) {
      validated.u = validUpgrades
    }
  }

  // A tile holds each buff once; rows go out in tile order, then buff id order.
  if (state.b && Array.isArray(state.b)) {
    const seen = new Set<number>()
    const b = filterRows(state.b, 'buff tile', MAX_BUFF_COUNT, (row) => {
      const [hexId, buffId] = row
      if (!inRange(hexId, 1, 63)) return false
      if (buffId === undefined || buffKeyByWireId(buffId) === undefined) return false
      const rank = buffRowRank(row)
      if (seen.has(rank)) return false
      seen.add(rank)
      return true
    })
    if (b) validated.b = b.sort((one, other) => buffRowRank(one) - buffRowRank(other))
  }

  return validated
}

const BELOW_ID: Readonly<Record<number, number>> = {
  [ATTR_PARAGON]: LINK_PARAGON_BELOW,
  [ATTR_REFINEMENT]: LINK_REFINEMENT_BELOW,
}
const LEVEL_OF_BELOW_ID: Readonly<Record<number, number>> = {
  [LINK_PARAGON_BELOW]: ATTR_PARAGON,
  [LINK_REFINEMENT_BELOW]: ATTR_REFINEMENT,
}

// Throws rather than write a value the 4-bit field would wrap: -1 written as
// is reads back as 15.
const toLinkRow = ([team, characterId, attrId, value]: AttrRow): AttrRow => {
  const below = BELOW_ID[attrId]
  const row: AttrRow =
    below !== undefined && value < 0
      ? [team, characterId, below, -value]
      : [team, characterId, attrId, value]
  if (!inRange(row[3], 0, MAX_ATTR_VALUE)) {
    throw new RangeError(`Upgrade value ${value} does not fit the link`)
  }
  return row
}

/* The rows as boards hold them, or null for rows the writer never makes: a
 * level below zero by 0 or past the lowest level, or one level of a hero sent
 * both as itself and as below zero. */
const fromLinkRows = (rows: readonly AttrRow[]): AttrRow[] | null => {
  const plain = new Set<string>()
  const below = new Set<string>()
  const out: AttrRow[] = []
  for (const [team, characterId, linkId, value] of rows) {
    const levelId = LEVEL_OF_BELOW_ID[linkId]
    if (levelId === undefined) {
      plain.add(`${team}:${characterId}:${linkId}`)
      out.push([team, characterId, linkId, value])
      continue
    }
    if (value === 0 || value > -attrMin(levelId)) return null
    below.add(`${team}:${characterId}:${levelId}`)
    out.push([team, characterId, levelId, -value])
  }
  for (const key of below) if (plain.has(key)) return null
  return out
}

function encodeBoard(writer: BitWriter, board: BoardState): void {
  const state = validateGridState(board)

  let mapId = 0
  if (board.m !== undefined) {
    const wireId = mapWireIdByKey(board.m)
    if (wireId === undefined) {
      // The board still restores via its serialized tiles; only the maps list's
      // highlight goes stale for the recipient.
      console.warn(`Map key "${board.m}" has no wire id, encoding as none`)
    }
    mapId = wireId ?? 0
  }
  writer.writeBits(mapId, MAP_ID_BITS)

  const isCompanionRow = (entry: number[]): boolean => splitPhantimalBandLocal(entry[1]!).index > 0
  const phantimals = (state.s ?? []).filter((entry) => !isCompanionRow(entry))
  const companions = (state.s ?? []).filter(isCompanionRow)

  let bitmap = 0
  if (state.t) bitmap |= SECTION_TILES
  if (state.c) bitmap |= SECTION_CHARACTERS
  if (state.a) bitmap |= SECTION_ARTIFACTS
  if (phantimals.length) bitmap |= SECTION_PHANTIMALS
  if (state.y) bitmap |= SECTION_SYNERGY
  if (state.u) bitmap |= SECTION_UPGRADES
  if (companions.length) bitmap |= SECTION_PHANTIMAL_COMPANIONS
  if (state.b) bitmap |= SECTION_BUFFS
  writer.writeBits(bitmap, SECTION_BITMAP_BITS)

  if (state.t) {
    writer.writeBits(state.t.length, TILE_COUNT_BITS)
    for (const entry of state.t) {
      writer.writeBits(entry[0]!, HEX_ID_BITS)
      writer.writeBits(entry[1]!, TILE_STATE_BITS)
    }
  }

  if (state.c) {
    writer.writeBits(state.c.length, CHARACTER_COUNT_BITS)
    for (const entry of state.c) {
      writer.writeBits(entry[0]!, HEX_ID_BITS)
      writer.writeBits(entry[1]!, CHARACTER_ID_BITS)
      writer.writeBits(entry[2]! - 1, TEAM_BITS)
    }
  }

  if (state.a) {
    writer.writeBits(state.a[0] ?? 0, ARTIFACT_BITS)
    writer.writeBits(state.a[1] ?? 0, ARTIFACT_BITS)
  }

  if (phantimals.length) {
    writer.writeBits(phantimals.length, PHANTIMAL_COUNT_BITS)
    for (const entry of phantimals) {
      writer.writeBits(entry[0]!, HEX_ID_BITS)
      writer.writeBits(entry[1]!, PHANTIMAL_ID_BITS)
      writer.writeBits(entry[2]! - 1, TEAM_BITS)
    }
  }

  if (state.y) {
    writer.writeBits(state.y.length, SYNERGY_COUNT_BITS)
    for (const entry of state.y) {
      writer.writeBits(entry[0]!, HEX_ID_BITS)
      writer.writeBits(entry[1]!, CHARACTER_ID_BITS)
      writer.writeBits(entry[2]! - 1, TEAM_BITS)
    }
  }

  if (state.u) {
    writer.writeBits(state.u.length, UPGRADE_COUNT_BITS)
    for (const entry of state.u) {
      const [team, characterId, attrId, value] = toLinkRow(entry as AttrRow)
      writer.writeBits(team - 1, TEAM_BITS)
      writer.writeBits(characterId, CHARACTER_ID_BITS)
      writer.writeBits(attrId, ATTR_ID_BITS)
      writer.writeBits(value, ATTR_VALUE_BITS)
    }
  }

  if (companions.length) {
    writer.writeBits(companions.length, PHANTIMAL_COUNT_BITS)
    for (const entry of companions) {
      writer.writeBits(entry[0]!, HEX_ID_BITS)
      const { ownerLocal, index } = splitPhantimalBandLocal(entry[1]!)
      writer.writeBits(ownerLocal, PHANTIMAL_ID_BITS)
      writer.writeBits(index, COMPANION_INDEX_BITS)
      writer.writeBits(entry[2]! - 1, TEAM_BITS)
    }
  }

  if (state.b) {
    writer.writeBits(state.b.length, BUFF_COUNT_BITS)
    for (const entry of state.b) {
      writer.writeBits(entry[0]!, HEX_ID_BITS)
      writer.writeBits(entry[1]!, BUFF_ID_BITS)
    }
  }
}

export function encodeLink(link: BinaryLinkInput): Uint8Array {
  const mode = wireModeByKey(link.mode)
  if (!mode) {
    throw new Error(`Unknown wire mode: ${link.mode}`)
  }

  // The decoder derives board count from the mode, so the encoded list must
  // match it exactly; our own callers always agree, so a mismatch is crafted
  // input and gets the filter-and-warn treatment.
  let boards = link.boards
  if (boards.length !== mode.boardCount) {
    console.warn(`Mode ${mode.key} expects ${mode.boardCount} boards, got ${boards.length}`)
    boards = boards.slice(0, mode.boardCount)
    while (boards.length < mode.boardCount) boards = [...boards, {}]
  }

  const writer = new BitWriter()
  writer.writeBits(mode.wireId, MODE_BITS)
  const active = Math.min(Math.max(link.active ?? 0, 0), mode.boardCount - 1)
  writer.writeBits(active, ACTIVE_BITS)
  writer.writeBits(link.d, DISPLAY_FLAGS_BITS)
  for (const board of boards) {
    // Arena boards never carry a map on the wire (their tiles are
    // authoritative) and a team mode's boards never carry buff tiles. The
    // decoder rejects either, so a crafted `m` or `b` is stripped to keep
    // every encoder output decodable.
    encodeBoard(writer, mode.wireId === 0 ? { ...board, m: undefined } : { ...board, b: undefined })
  }
  return writer.getBytes()
}

function decodeBoard(reader: BitReader): BoardState | null {
  const mapId = reader.readBits(MAP_ID_BITS)
  let mapKey: string | undefined
  if (mapId !== 0) {
    mapKey = mapKeyByWireId(mapId)
    if (mapKey === undefined) return null
  }

  const bitmap = reader.readBits(SECTION_BITMAP_BITS)

  const board: BoardState = {}
  if (mapKey !== undefined) board.m = mapKey

  // Every counted section rejects a zero count: the encoder never writes an
  // empty section (validation drops them), so a zero count proves the bytes
  // are another format's.
  if (bitmap & SECTION_TILES) {
    const count = reader.readBits(TILE_COUNT_BITS)
    if (count === 0) return null
    board.t = []
    for (let i = 0; i < count; i++) {
      board.t.push([reader.readBits(HEX_ID_BITS), reader.readBits(TILE_STATE_BITS)])
    }
  }

  if (bitmap & SECTION_CHARACTERS) {
    const count = reader.readBits(CHARACTER_COUNT_BITS)
    if (count === 0) return null
    board.c = []
    for (let i = 0; i < count; i++) {
      board.c.push([
        reader.readBits(HEX_ID_BITS),
        reader.readBits(CHARACTER_ID_BITS),
        reader.readBits(TEAM_BITS) + 1,
      ])
    }
  }

  if (bitmap & SECTION_ARTIFACTS) {
    const ally = reader.readBits(ARTIFACT_BITS)
    const enemy = reader.readBits(ARTIFACT_BITS)
    board.a = [ally === 0 ? null : ally, enemy === 0 ? null : enemy]
  }

  if (bitmap & SECTION_PHANTIMALS) {
    const count = reader.readBits(PHANTIMAL_COUNT_BITS)
    if (count === 0) return null
    board.s = []
    for (let i = 0; i < count; i++) {
      board.s.push([
        reader.readBits(HEX_ID_BITS),
        reader.readBits(PHANTIMAL_ID_BITS),
        reader.readBits(TEAM_BITS) + 1,
      ])
    }
  }

  if (bitmap & SECTION_SYNERGY) {
    const count = reader.readBits(SYNERGY_COUNT_BITS)
    if (count === 0) return null
    board.y = []
    for (let i = 0; i < count; i++) {
      board.y.push([
        reader.readBits(HEX_ID_BITS),
        reader.readBits(CHARACTER_ID_BITS),
        reader.readBits(TEAM_BITS) + 1,
      ])
    }
  }

  if (bitmap & SECTION_UPGRADES) {
    const count = reader.readBits(UPGRADE_COUNT_BITS)
    if (count === 0) return null
    const rows: AttrRow[] = []
    for (let i = 0; i < count; i++) {
      rows.push([
        reader.readBits(TEAM_BITS) + 1,
        reader.readBits(CHARACTER_ID_BITS),
        reader.readBits(ATTR_ID_BITS),
        reader.readBits(ATTR_VALUE_BITS),
      ])
    }
    const u = fromLinkRows(rows)
    if (!u) return null
    board.u = u
  }

  if (bitmap & SECTION_PHANTIMAL_COMPANIONS) {
    const count = reader.readBits(PHANTIMAL_COUNT_BITS)
    if (count === 0) return null
    board.s ??= []
    for (let i = 0; i < count; i++) {
      const hexId = reader.readBits(HEX_ID_BITS)
      const localId = reader.readBits(PHANTIMAL_ID_BITS)
      const index = reader.readBits(COMPANION_INDEX_BITS)
      // Index 0 is the phantimal itself, which only the phantimal section carries.
      if (index === 0) return null
      board.s.push([hexId, joinPhantimalBandLocal(localId, index), reader.readBits(TEAM_BITS) + 1])
    }
  }

  if (bitmap & SECTION_BUFFS) {
    const count = reader.readBits(BUFF_COUNT_BITS)
    if (count === 0) return null
    board.b = []
    let last = 0
    for (let i = 0; i < count; i++) {
      const hexId = reader.readBits(HEX_ID_BITS)
      const buffId = reader.readBits(BUFF_ID_BITS)
      const row = [hexId, buffId]
      const rank = buffRowRank(row)
      if (!hexId || rank <= last || buffKeyByWireId(buffId) === undefined) return null
      last = rank
      board.b.push(row)
    }
  }

  return board
}

// Returns null without logging, because old and mangled links are ordinary input.
export function decodeLink(bytes: Uint8Array): BinaryLinkState | null {
  if (!bytes || bytes.length === 0) return null
  try {
    const reader = new BitReader(bytes)
    const mode = wireModeById(reader.readBits(MODE_BITS))
    if (!mode) return null
    const active = Math.min(reader.readBits(ACTIVE_BITS), mode.boardCount - 1)
    const d = reader.readBits(DISPLAY_FLAGS_BITS)

    const boards: BoardState[] = []
    for (let i = 0; i < mode.boardCount; i++) {
      const board = decodeBoard(reader)
      if (board === null) return null
      // Arena boards never carry a map and a team mode's boards never carry
      // buff tiles (the encoder strips both); either here proves the bytes
      // are another format's.
      if (mode.wireId === 0 ? board.m !== undefined : board.b !== undefined) return null
      boards.push(board)
    }

    if (!reader.atCleanEnd()) return null
    return { mode: mode.key, active, d, boards }
  } catch {
    return null
  }
}
