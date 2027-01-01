/* Team mode registry: the single source of truth for the Teams page's grid modes
 * and their variants.
 *
 * A mode is a board count plus per-board default maps; the page's mode picker,
 * per-mode persistence slots, saved-team validation, share-link routing and the
 * wire id all key off this table. Board counts are unique across modes, so a
 * mode key, a board count and a wire id name the same thing.
 *
 * A variant is a named per-board map list (Supreme League, Guild Duel), played
 * in one mode or, as Treasure Rush is, in several. It is derived from the
 * boards' ordered map keys wherever it is needed and never persisted: nothing
 * about it reaches the JSON payload, the wire, or a storage key, so anything
 * not present in the boards themselves cannot be a variant. A new in-game mode
 * on existing board counts is a list in src/data/maps.json, a TEAM_VARIANTS
 * row, a label file and a name file; only a new board count is a new mode (a
 * TEAM_MODES row, a wire id, a slot).
 */

import type { MultiGridState } from '@/lib/teams/gridStateSerializer'
import { MODE_BOARDS, type ModeListKey } from '../mapModeLists'
import { DEFAULT_MAP_KEY, mapTileRows } from '../maps'
import { stripRetiredSeasonal } from '../seasonal'

export type TeamModeKey = '1v1' | '2v2' | '3v3' | '4v4' | '5v5'

export interface TeamModeConfig {
  key: TeamModeKey
  labelKey: string
  boardCount: number
  // The neutral list: pads short payloads and is the Default choice.
  defaultMaps: string[]
  // The variant a fresh slate opens on; absent means the default maps.
  initialVariant?: ModeListKey
  // Whether the Wrap toggle shows: the boards split into rows (fitBoardsRow).
  canWrap: boolean
  // Whether the mode fields a synergy hero: the in-game friend-assist mechanic
  // is 1v1-only, and normalizeTeamPayload strips y from modes without it. The
  // Format menu shows with it, as its other format also needs a lone board.
  allowSynergy: boolean
  // Whether the screenshot import reads the mode's matches: its readers know
  // a match of one map, and the map strip of a match of three or five.
  canImport: boolean
}

export interface TeamVariantConfig {
  key: ModeListKey
  // The modes it is played in; one with fewer boards than `maps` uses the
  // first of them.
  modes: TeamModeKey[]
  labelKey: string
  // The full name, which the label abbreviates in some languages.
  nameKey: string
  // One map key per board, in board order: the in-game list.
  maps: string[]
}

const defaultMapList = (count: number): string[] => Array<string>(count).fill(DEFAULT_MAP_KEY)

const teamMode = (
  key: TeamModeKey,
  boardCount: number,
  initialVariant?: ModeListKey,
): TeamModeConfig => ({
  key,
  labelKey: `app.mode-${key}`,
  boardCount,
  defaultMaps: defaultMapList(boardCount),
  ...(initialVariant && { initialVariant }),
  canWrap: boardCount > 3,
  allowSynergy: boardCount === 1,
  canImport: [1, 3, 5].includes(boardCount),
})

export const TEAM_MODES: Record<TeamModeKey, TeamModeConfig> = {
  '1v1': teamMode('1v1', 1),
  '2v2': teamMode('2v2', 2),
  '3v3': teamMode('3v3', 3, 'sa'),
  '4v4': teamMode('4v4', 4),
  '5v5': teamMode('5v5', 5, 'sl'),
}

/* A variant's maps, with their buffs and effects, come from its list in
 * src/data/maps.json, where a map appears at most once, so Treasure Rush lists
 * its one map once and plays it on every board. A rotation edits a variant's
 * list, all of a board's entry together, and nowhere else: slots and records
 * keep their maps, and boards that no longer match stop reading as that
 * variant. */
const listMaps = (key: ModeListKey): string[] => MODE_BOARDS[key].map((board) => board.map)

export const TEAM_VARIANTS: Record<ModeListKey, TeamVariantConfig> = {
  sl: {
    key: 'sl',
    modes: ['5v5'],
    labelKey: 'app.mode-sl',
    nameKey: 'app.mode-sl-name',
    maps: listMaps('sl'),
  },
  sa: {
    key: 'sa',
    modes: ['3v3'],
    labelKey: 'app.mode-sa',
    nameKey: 'app.mode-sa-name',
    maps: listMaps('sa'),
  },
  gd: {
    key: 'gd',
    modes: ['3v3'],
    labelKey: 'app.mode-gd',
    nameKey: 'app.mode-gd-name',
    maps: listMaps('gd'),
  },
  tr: {
    key: 'tr',
    modes: ['2v2', '3v3', '4v4', '5v5'],
    labelKey: 'app.mode-tr',
    nameKey: 'app.mode-tr-name',
    maps: Array<string>(TEAM_MODES['5v5'].boardCount).fill(MODE_BOARDS.tr[0]!.map),
  },
}

export const TEAM_MODE_ORDER: TeamModeKey[] = ['1v1', '2v2', '3v3', '4v4', '5v5']

export const DEFAULT_TEAM_MODE: TeamModeKey = '5v5'

export const MAX_SAVED_TEAMS = 500

export const DEFAULT_VARIANT = 'default' as const
// What a picker, a filter, or a rebuild can name.
export type TeamVariantChoice = ModeListKey | typeof DEFAULT_VARIANT
// null = custom maps, matching nothing.
export type VariantMatch = TeamVariantChoice | null

export const isTeamModeKey = (key: unknown): key is TeamModeKey =>
  typeof key === 'string' && Object.hasOwn(TEAM_MODES, key)

export const teamModeForBoardCount = (count: number): TeamModeKey | undefined =>
  TEAM_MODE_ORDER.find((key) => TEAM_MODES[key].boardCount === count)

export const variantMaps = (mode: TeamModeKey, choice: TeamVariantChoice): string[] =>
  choice === DEFAULT_VARIANT
    ? TEAM_MODES[mode].defaultMaps
    : TEAM_VARIANTS[choice].maps.slice(0, TEAM_MODES[mode].boardCount)

// The mode's variants, each with the maps of that mode's boards.
export const variantsForMode = (mode: TeamModeKey): TeamVariantConfig[] =>
  Object.values(TEAM_VARIANTS)
    .filter((variant) => variant.modes.includes(mode))
    .map((variant) => ({ ...variant, maps: variantMaps(mode, variant.key) }))

interface VariantOption {
  key: TeamVariantChoice
  label: string
  tip?: string
}

/* What a picker or a filter of types offers in a mode: Default, then the named
 * types. A full name is the tip only where the label abbreviates it, as some
 * languages label a type with its full name. */
export const variantOptions = (mode: TeamModeKey, t: (key: string) => string): VariantOption[] => [
  { key: DEFAULT_VARIANT, label: t('app.default') },
  ...variantsForMode(mode).map(({ key, labelKey, nameKey }) => {
    const label = t(labelKey)
    const name = t(nameKey)
    return { key, label, tip: name === label ? undefined : name }
  }),
]

export const initialMaps = (mode: TeamModeKey): string[] =>
  variantMaps(mode, TEAM_MODES[mode].initialVariant ?? DEFAULT_VARIANT)

// The maps a new team starts on.
export const newTeamMaps = (mode: TeamModeKey, match: VariantMatch): string[] =>
  match === null ? initialMaps(mode) : variantMaps(mode, match)

/* Ordered exact match of the boards' map keys against the mode's lists. A
 * board without a key counts as the mode's default map for its index, which is
 * what a fresh context gives it. */
export function matchVariant(
  mode: TeamModeKey,
  maps: readonly (string | undefined)[],
): VariantMatch {
  const { defaultMaps } = TEAM_MODES[mode]
  if (maps.length !== defaultMaps.length) return null
  const resolved = maps.map((map, i) => map ?? defaultMaps[i])
  const equals = (list: readonly string[]): boolean => list.every((map, i) => map === resolved[i])
  if (equals(defaultMaps)) return DEFAULT_VARIANT
  return variantsForMode(mode).find((variant) => equals(variant.maps))?.key ?? null
}

/* Resolve the team mode for a decoded payload. A present `mode` is honored only
 * when its board count matches the payload (a contradictory or unknown mode is
 * treated as absent), so a crafted payload can never smuggle a wrong-shaped
 * board array into a mode's slot. Mode-less payloads take the smallest mode
 * that fits. */
export function resolveTeamMode(state: MultiGridState): TeamModeKey {
  const count = state.boards.length
  if (isTeamModeKey(state.mode) && TEAM_MODES[state.mode].boardCount === count) {
    return state.mode
  }
  return TEAM_MODE_ORDER.find((key) => TEAM_MODES[key].boardCount >= count) ?? DEFAULT_TEAM_MODE
}

/* Normalize a decoded payload to its mode's exact shape: truncate extra boards,
 * pad missing ones as empty boards on the mode's default maps. Teams-page ingress
 * only; /share stays lenient and renders payloads as-is. */
export function normalizeTeamPayload(state: MultiGridState, mode: TeamModeKey): MultiGridState {
  const { boardCount, defaultMaps, allowSynergy } = TEAM_MODES[mode]
  // Retired seasonal content must not reach live boards: its reused ids would
  // resolve to the new season's content. Saved records keep theirs (this runs
  // on ingress only); display surfaces mask instead of resolving.
  state = stripRetiredSeasonal(state)
  let boards = state.boards.slice(0, boardCount)
  // A board is restored from its tile rows, so an empty one carries its map's.
  while (boards.length < boardCount) {
    const map = defaultMaps[boards.length]!
    boards.push({ t: mapTileRows(map), m: map })
  }
  // Synergy units are 1v1-only content. On other modes a crafted y section
  // would bypass the page-wide duplicate repair (its ids differ from the base
  // hero's), so it is stripped at ingress rather than rendered leniently.
  if (!allowSynergy) {
    boards = boards.map((board) => {
      if (board.y === undefined) return board
      const stripped = { ...board }
      delete stripped.y
      return stripped
    })
  }
  return { ...state, boards, mode }
}
