import { describe, expect, it } from 'vitest'

import { findMapByTiles } from '@/lib/mapLookup'
import { DEFAULT_MAP_KEY, mapTileRows } from '@/lib/maps'
import type { MultiGridState } from '@/lib/teams/gridStateSerializer'
import {
  DEFAULT_VARIANT,
  isTeamModeKey,
  matchVariant,
  normalizeTeamPayload,
  resolveTeamMode,
  TEAM_MODE_ORDER,
  TEAM_VARIANTS,
  variantMaps,
  variantsForMode,
  type TeamVariantChoice,
} from '@/lib/teams/modes'

const boards = (count: number): MultiGridState => ({
  boards: Array.from({ length: count }, () => ({ m: 'arena1' })),
})

describe('TEAM_VARIANTS registry', () => {
  it('round-trips every choice through variantMaps and matchVariant', () => {
    for (const mode of TEAM_MODE_ORDER) {
      const choices: TeamVariantChoice[] = [
        DEFAULT_VARIANT,
        ...variantsForMode(mode).map((variant) => variant.key),
      ]
      for (const choice of choices) {
        expect(matchVariant(mode, variantMaps(mode, choice))).toBe(choice)
      }
    }
  })
})

describe('matchVariant', () => {
  it('lights Default for the neutral list and nothing for custom maps', () => {
    expect(matchVariant('3v3', ['arena1', 'arena1', 'arena1'])).toBe(DEFAULT_VARIANT)
    expect(matchVariant('3v3', ['arena1', 'arena3', 'arena1'])).toBeNull()
    expect(matchVariant('1v1', ['arena2'])).toBeNull()
  })

  it('treats a missing key as the default map for that board', () => {
    expect(matchVariant('3v3', [undefined, DEFAULT_MAP_KEY, undefined])).toBe(DEFAULT_VARIANT)
    expect(matchVariant('5v5', [undefined, ...TEAM_VARIANTS.sl.maps.slice(1)])).toBe('sl')
  })
})

describe('isTeamModeKey', () => {
  it('accepts registry keys and rejects everything else, the retired 5v5sl included', () => {
    expect(isTeamModeKey('3v3')).toBe(true)
    expect(isTeamModeKey('5v5')).toBe(true)
    expect(isTeamModeKey('5v5sl')).toBe(false)
    expect(isTeamModeKey('6v6')).toBe(false)
    expect(isTeamModeKey(undefined)).toBe(false)
    expect(isTeamModeKey(3)).toBe(false)
    // Inherited property names are not modes.
    expect(isTeamModeKey('toString')).toBe(false)
    expect(isTeamModeKey('__proto__')).toBe(false)
  })
})

describe('resolveTeamMode', () => {
  it('goes by the board count when the mode is missing, unknown or contradicts it', () => {
    expect(resolveTeamMode(boards(4))).toBe('4v4')
    expect(resolveTeamMode({ ...boards(2), mode: '5v5' })).toBe('2v2')
    // The retired mode of the Supreme League teams.
    expect(resolveTeamMode({ ...boards(5), mode: '5v5sl' })).toBe('5v5')
  })
})

describe('normalizeTeamPayload', () => {
  // Padding is shape repair for a crafted payload, not a fresh slate: the
  // neutral map, never the mode's initial type list.
  it('pads short payloads with empty boards on the mode default maps', () => {
    const payload: MultiGridState = { boards: [{ m: 'arena2', c: [[1, 11, 0]] }] }
    const normalized = normalizeTeamPayload(payload, '3v3')
    expect(normalized.boards).toHaveLength(3)
    expect(normalized.boards[0]).toEqual({ m: 'arena2', c: [[1, 11, 0]] })
    // A board is restored from its tile rows, so an empty one carries its map's.
    const empty = { t: mapTileRows('arena1'), m: 'arena1' }
    expect(normalized.boards.slice(1)).toEqual([empty, empty])
    expect(findMapByTiles(empty.t)).toBe('arena1')
    expect(normalized.mode).toBe('3v3')
  })
})

describe('normalizeTeamPayload synergy strip', () => {
  it('keeps synergy units only on the mode that allows them', () => {
    const synergy = { y: [[1, 50, 1]] }
    const other = { c: [[2, 7, 1]] }
    const normalized = normalizeTeamPayload({ boards: [synergy, other, synergy] }, '3v3')
    expect(normalized.boards).toEqual([{}, other, {}])
    expect(normalizeTeamPayload({ boards: [synergy] }, '1v1').boards[0]).toMatchObject(synergy)
  })
})
