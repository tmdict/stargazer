/* Saved-team records: types, canonical data, and per-record validation shared
 * by library hydration and file import.
 *
 * `data` is always CANONICAL: the encoded MultiGridState stripped of viewer
 * state (`active` board pointer and `d` display flags) and re-encoded through
 * this codebase's serializer. Team content only, so equal content is byte-equal,
 * which is what makes the unsaved-changes compare and import dedupe trustworthy.
 */

import { collapseAttrRows, isKnownAttrId, type AttrRow } from '@/lib/characters/attributes'
import { resolveBoardMap } from '@/lib/mapLookup'
import { sanitizeName } from '@/lib/names'
import { hasRetiredSeasonal, hasSeasonalContent } from '@/lib/seasonal'
import { decodeTeamData, encodeTeamData } from '@/lib/teams/codec'
import {
  BOARD_CONTENT_KEYS,
  type BoardState,
  type MultiGridState,
} from '@/lib/teams/gridStateSerializer'
import { isTeamModeKey, resolveTeamMode, TEAM_MODES, type TeamModeKey } from './modes'

export interface SavedTeam {
  id: string
  name: string
  mode: TeamModeKey
  // Canonical encoded MultiGridState (JSON interchange, viewer state stripped).
  data: string
  createdAt: number
  updatedAt: number
}

/* `u` rows normalized to what the serializer itself would emit — well-formed,
 * known attrIds, real teams, integer characterIds, clamped, non-default,
 * deduped last-wins, sorted — so a hand-crafted or crafted-payload record
 * still canonicalizes byte-equal to a fresh snapshot of the same content.
 * Anything else drops like unregistered keys (single-deployment app: it can
 * only come from crafted input, and a kept row the serializer can never
 * re-emit would flag the record as dirty forever). characterId 0 stays legal:
 * it is the reserved team-scope sentinel, mirroring the binary codec. */
const canonicalAttrRows = (rows: unknown): AttrRow[] | undefined => {
  if (!Array.isArray(rows)) return undefined
  const valid: AttrRow[] = []
  for (const row of rows) {
    if (!Array.isArray(row) || row.length !== 4) continue
    const [team, characterId, attrId, value] = row as unknown[]
    if (
      typeof team !== 'number' ||
      typeof characterId !== 'number' ||
      typeof attrId !== 'number' ||
      typeof value !== 'number' ||
      (team !== 1 && team !== 2) ||
      !Number.isInteger(characterId) ||
      characterId < 0 ||
      !isKnownAttrId(attrId)
    ) {
      continue
    }
    valid.push(row as AttrRow)
  }
  const collapsed = collapseAttrRows(valid)
  return collapsed.length > 0 ? collapsed : undefined
}

// The serializer writes artifacts as an [ally, enemy] pair, and only when one is set.
const canonicalArtifacts = (pair: (number | null)[] | undefined): (number | null)[] | undefined =>
  pair?.length === 2 && pair.some((id) => id !== null) ? pair : undefined

/* Strip viewer state and re-encode. Boards are rebuilt key-by-key from
 * BOARD_CONTENT_KEYS (the serializer's emission order) so a hand-ordered import
 * and a fresh serialize of the same content produce identical bytes, and any
 * unregistered key is dropped, as is a section the serializer would leave out
 * (an empty one, or artifacts with none set). The mode is re-resolved so a canonical string is
 * total and self-consistent even for hand-crafted input, and every board gets
 * its map key through the restore's own rule, so record-level derivations (the
 * type chip) and the live boards a record loads into name the same maps.
 * Null = undecodable. */
export function canonicalTeamData(encoded: string): string | null {
  const decoded = decodeTeamData(encoded)
  return decoded ? canonicalEncoding(decoded) : null
}

function canonicalEncoding(decoded: MultiGridState): string | null {
  if (decoded.boards.length === 0) return null
  const canonical: MultiGridState = {
    boards: decoded.boards.map((board) => {
      const ordered: BoardState = {}
      for (const key of BOARD_CONTENT_KEYS) {
        const value =
          key === 'u'
            ? canonicalAttrRows(board.u)
            : key === 'm'
              ? resolveBoardMap(board)
              : key === 'a'
                ? canonicalArtifacts(board.a)
                : board[key]?.length
                  ? board[key]
                  : undefined
        if (value !== undefined) (ordered as Record<string, unknown>)[key] = value
      }
      return ordered
    }),
    mode: resolveTeamMode(decoded),
    // Provenance, not viewer state: preserved — never re-stamped — so a
    // record keeps saying which pool it was built from. Absent (a payload
    // with no provenance) stays absent; JSON.stringify drops the key.
    season: decoded.season,
  }
  return encodeTeamData(canonical)
}

/* A record's `data` as already checked, memoized on the immutable data string
 * as the other per-data caches are: the library is validated again in full on
 * every change and every write from another tab. Canonicalization reads nothing
 * that changes within a deployment, so an entry never goes stale. A failure is
 * not kept: the next write drops its record. */
interface CheckedData {
  canonical: string
  boardCount: number
}
const checkedData = new Map<string, CheckedData>()

function checkRecordData(data: string): CheckedData | null {
  const cached = checkedData.get(data)
  if (cached) return cached
  const decoded = decodeTeamData(data)
  const canonical = decoded && canonicalEncoding(decoded)
  if (!decoded || !canonical) return null
  const checked = { canonical, boardCount: decoded.boards.length }
  checkedData.set(data, checked)
  return checked
}

/* The season a record's retired seasonal content came from, or null when
 * loading it would drop nothing — the load paths' one call for the
 * "Season {n} content removed" notice. */
export function retiredSeasonOf(encoded: string): number | null {
  const decoded = decodeTeamData(encoded)
  return decoded?.season !== undefined && hasRetiredSeasonal(decoded) ? decoded.season : null
}

/* Equality identity for a team's content. `season` counts if and only if the
 * payload holds seasonal content: a reused seasonal id names a different
 * artifact/phantimal each season (so the stamp disambiguates real content),
 * while on a seasonal-free team the stamp is invisible bookkeeping — without
 * this exclusion every pre-cutover record would read as edited (dirty dot,
 * import duplicate) once the current season moves past its stamp. */
export function teamContentKey(encoded: string): string | null {
  const canonical = canonicalTeamData(encoded)
  if (canonical === null) return null
  const decoded = decodeTeamData(canonical)!
  if (decoded.season === undefined || hasSeasonalContent(decoded)) return canonical
  delete decoded.season
  return encodeTeamData(decoded)
}

/* Whether boards hold work no saved team keeps. */
export function holdsUnsavedWork(encoded: string, source: SavedTeam | undefined): boolean {
  if (source) return teamContentKey(encoded) !== teamContentKey(source.data)
  const decoded = decodeTeamData(encoded)
  return !!decoded?.boards.some(
    (board) => board.c?.length || board.s?.length || board.a?.length || board.y?.length,
  )
}

/* What boards that came from a saved team do when a newer version of it
 * arrives, from a Drive sync or another tab. Boards without unsaved work
 * `follow` it, so that Save cannot write the older version back over it.
 * Boards edited since `leave` the team, so that Save adds a second one and
 * both versions are kept. */
export function onNewerVersion(
  encoded: string,
  before: SavedTeam,
  after: SavedTeam,
): 'follow' | 'leave' | 'stay' {
  // The boards' own Save changes the record too.
  if (!holdsUnsavedWork(encoded, after)) return 'stay'
  if (!holdsUnsavedWork(encoded, before)) return 'follow'
  return holdsUnsavedWork(before.data, after) ? 'leave' : 'stay'
}

/* Validate one record from untrusted storage (hydration) or an import file.
 * Returns a normalized record (name sanitized, data canonicalized) or null.
 * Rules: known mode; decodable data whose board count matches the mode. Map keys
 * are NOT checked against the map registry: the serialized `t` tile states are
 * authoritative (restore resets tiles and replays them), so a record referencing
 * a retired map still restores and previews correctly; only the maps list's
 * highlight has nothing to point at. */
export function validateSavedTeam(record: unknown): SavedTeam | null {
  if (typeof record !== 'object' || record === null) return null
  const { id, name, mode, data, createdAt, updatedAt } = record as Record<string, unknown>

  if (typeof id !== 'string' || id.length === 0) return null
  const cleanName = sanitizeName(name)
  if (!cleanName) return null
  if (!isTeamModeKey(mode)) return null
  if (typeof data !== 'string') return null

  const checked = checkRecordData(data)
  if (!checked || checked.boardCount !== TEAM_MODES[mode].boardCount) return null

  return {
    id,
    name: cleanName,
    mode,
    data: checked.canonical,
    createdAt: typeof createdAt === 'number' ? createdAt : 0,
    updatedAt: typeof updatedAt === 'number' ? updatedAt : 0,
  }
}
