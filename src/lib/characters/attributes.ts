/* Per-hero attribute registry: the single source of truth for every value a
 * hero placed on a board other than Honor Duel's carries beyond its position:
 * the levelled upgrades (paragon, EX refinement) and the skill mode.
 * Serialized as the GridState `u` section (uniform rows [team, characterId,
 * attrId, value]) and held in memory as per-hero records keyed by attrId
 * (useGridContext's attrs map). An Honor Duel board keeps its hero values in
 * the same records under ids of their own (lib/hd/board.ts), which no id here
 * may take.
 *
 * APPEND-ONLY: attrIds are never reused or renumbered; retiring an attribute
 * reserves its id forever. characterId 0 is reserved for future team-scoped
 * rows (hero ids start at 1). The binary link codec carries these same rows in
 * its generic upgrades section, whose 4-bit value field holds 0 to 15: a level
 * below zero travels there under a link-only id of its own. The registry
 * contract test pins both.
 */

import { SKILL_MODES } from '@/lib/skills/skillModes'
import { Team } from '@/lib/types/team'
import { fitLevels, LEVEL_RANGE, type UpgradeKind, type UpgradeLevels } from './upgradeLevels'

export const ATTR_PARAGON = 1
export const ATTR_REFINEMENT = 2
export const ATTR_SKILL_MODE = 3
// Link-only: a paragon or refinement below zero, carried as how far below. No
// board, roster or saved team holds these ids.
export const LINK_PARAGON_BELOW = 4
export const LINK_REFINEMENT_BELOW = 5

interface AttrConfig {
  id: number
  // Stable code-facing name. An upgrade's name is also its app locale key.
  name: string
  min: number
  max: number
  default: number
}

// What each upgrade level means, and its range, is in upgradeLevels.ts.
export const HERO_ATTRS: readonly AttrConfig[] = [
  { id: ATTR_PARAGON, name: 'paragon', ...LEVEL_RANGE.paragon, default: 0 },
  { id: ATTR_REFINEMENT, name: 'refinement', ...LEVEL_RANGE.refinement, default: 0 },
  // The position in the hero's SKILL_MODES list; max is the field's limit.
  { id: ATTR_SKILL_MODE, name: 'skill-mode', min: 0, max: 15, default: 0 },
]

// The levelled upgrades. Rosters store only these.
export const UPGRADE_ATTRS: readonly number[] = [ATTR_PARAGON, ATTR_REFINEMENT]

export const kindOfAttr = (attrId: number): UpgradeKind | undefined =>
  attrId === ATTR_PARAGON ? 'paragon' : attrId === ATTR_REFINEMENT ? 'refinement' : undefined

const BY_ID = new Map(HERO_ATTRS.map((attr) => [attr.id, attr]))

export const isKnownAttrId = (attrId: number): boolean => BY_ID.has(attrId)

export const attrMin = (attrId: number): number => BY_ID.get(attrId)?.min ?? 0

export const attrMax = (attrId: number): number => BY_ID.get(attrId)?.max ?? 0

export const attrDefault = (attrId: number): number => BY_ID.get(attrId)?.default ?? 0

/* A skill mode's range is the hero's own mode list, looked up by the exact id:
 * a hero without one (and any companion or synergy id) clamps to the default,
 * so its row drops. */
export const clampAttr = (attrId: number, value: number, characterId: number): number => {
  const config = BY_ID.get(attrId)
  if (!config || !Number.isFinite(value)) return 0
  const max =
    attrId === ATTR_SKILL_MODE ? (SKILL_MODES[characterId]?.modes.length ?? 1) - 1 : config.max
  return Math.min(Math.max(Math.round(value), config.min), max)
}

/* One hero's attribute values, keyed by attrId; absent key = the attr's
 * default. Treated as a value object: transfers move the whole record. */
export type AttrRecord = Record<number, number>

export const upgradeLevels = (record: AttrRecord | undefined): UpgradeLevels => ({
  paragon: record?.[ATTR_PARAGON] ?? 0,
  refinement: record?.[ATTR_REFINEMENT] ?? 0,
})

// The record with both levels set, its other values kept, and a level at its
// default left out.
export const withUpgradeLevels = (record: AttrRecord, levels: UpgradeLevels): AttrRecord => {
  const next: AttrRecord = {
    ...record,
    [ATTR_PARAGON]: levels.paragon,
    [ATTR_REFINEMENT]: levels.refinement,
  }
  for (const attrId of UPGRADE_ATTRS) if (next[attrId] === attrDefault(attrId)) delete next[attrId]
  return next
}

// A record's levels as the game allows the pair (fitLevels).
export const fitRecord = (record: AttrRecord): AttrRecord => {
  const levels = upgradeLevels(record)
  const fitted = fitLevels(levels)
  return fitted.refinement === levels.refinement ? record : withUpgradeLevels(record, fitted)
}

/* The values a kind of board lets a hero carry: each board holds its heroes'
 * records under one set of rules, and an id outside them clamps to its default
 * and is never stored. */
export interface AttrRules {
  clamp: (attrId: number, value: number, characterId: number) => number
  defaultOf: (attrId: number, characterId: number) => number
  // Makes a clamped record one the game allows, where its values depend on
  // each other.
  fit?: (record: AttrRecord) => AttrRecord
  // Values that belong to the hero's side: one that changes teams leaves them
  // behind.
  sideBound: readonly number[]
}

export const HERO_ATTR_RULES: AttrRules = {
  clamp: clampAttr,
  defaultOf: attrDefault,
  fit: fitRecord,
  sideBound: [],
}

export const TOP_LEVELS: AttrRecord = {
  [ATTR_PARAGON]: attrMax(ATTR_PARAGON),
  [ATTR_REFINEMENT]: attrMax(ATTR_REFINEMENT),
}

/* A serialized `u` row. */
export type AttrRow = [team: Team, characterId: number, attrId: number, value: number]

/* Canonical row order for emission and canonicalization: one comparator so
 * identical content is always byte-identical (the unsaved-changes compare and
 * import dedupe are byte compares). */
export const compareAttrRows = (a: AttrRow, b: AttrRow): number =>
  a[0] - b[0] || a[1] - b[1] || a[2] - b[2]

/* The rows a board holds for the given ones, in canonical order: each value
 * clamped to its range, the last row winning per (team, hero, attribute), a
 * hero's levels fitted as the game allows the pair, and a row left at its
 * default dropped. Takes rows whose team and attrId the caller has checked. */
export function collapseAttrRows(rows: readonly AttrRow[]): AttrRow[] {
  // The sort is stable, so the rows of one (team, hero, attribute) keep their
  // given order and the last of each run is the one that wins. A row already in
  // range is kept as it is: a saved-team library collapses every record's rows
  // at load, which must not build a key and a copy for each.
  const sorted = [...rows].sort(compareAttrRows)
  const collapsed: AttrRow[] = []
  for (let i = 0; i < sorted.length; i++) {
    const row = sorted[i]!
    const next = sorted[i + 1]
    if (next && compareAttrRows(row, next) === 0) continue
    const [team, characterId, attrId, value] = row
    const clamped = clampAttr(attrId, value, characterId)
    if (clamped === attrDefault(attrId)) continue
    collapsed.push(clamped === value ? row : [team, characterId, attrId, clamped])
  }
  return fitLevelRows(collapsed)
}

// Canonical rows put a hero's refinement right after its paragon. A tier below
// Supreme+ cuts the weapon, which can add a row (a Supreme hero with no
// refinement row holds four stars) or drop one (Mythic has no weapon).
const fitLevelRows = (rows: AttrRow[]): AttrRow[] => {
  if (!rows.some(([, , attrId, value]) => attrId === ATTR_PARAGON && value < 0)) return rows
  const fitted: AttrRow[] = []
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]!
    fitted.push(row)
    const [team, characterId, attrId, paragon] = row
    if (attrId !== ATTR_PARAGON || paragon >= 0) continue
    const next = rows[i + 1]
    const held =
      next && next[0] === team && next[1] === characterId && next[2] === ATTR_REFINEMENT
        ? next
        : undefined
    if (held) i++
    const { refinement } = fitLevels({ paragon, refinement: held?.[3] ?? 0 })
    if (refinement === 0) continue
    fitted.push(held?.[3] === refinement ? held : [team, characterId, ATTR_REFINEMENT, refinement])
  }
  return fitted
}

/* Sparse rows for one hero's record, unsorted (callers collect across heroes,
 * then sort once with compareAttrRows). */
export function attrRowsFor(team: Team, characterId: number, attrs: AttrRecord): AttrRow[] {
  const rows: AttrRow[] = []
  for (const [id, value] of Object.entries(attrs)) {
    const attrId = Number(id)
    if (isKnownAttrId(attrId) && value !== attrDefault(attrId)) {
      rows.push([team, characterId, attrId, value])
    }
  }
  return rows
}
