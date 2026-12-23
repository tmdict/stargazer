import { describe, expect, it } from 'vitest'

import { DEFAULT_MAP_KEY } from '@/lib/maps'
import { MAX_NAME_LENGTH, sanitizeName, uniqueName } from '@/lib/names'
import { decodeTeamData, encodeTeamData } from '@/lib/teams/codec'
import type { MultiGridState } from '@/lib/teams/gridStateSerializer'
import {
  canonicalTeamData,
  holdsUnsavedWork,
  validateSavedTeam,
  type SavedTeam,
} from '@/lib/teams/savedTeam'
import { Team } from '@/lib/types/team'

const encode = (state: MultiGridState): string => encodeTeamData(state)

const THREE_BOARDS: MultiGridState = {
  boards: [{ m: 'arena1', c: [[1, 11, Team.ALLY]] }, { m: 'arena2' }, { m: 'arena3' }],
  mode: '3v3',
}

describe('canonicalTeamData', () => {
  it('is idempotent and independent of input key order', () => {
    const canonical = canonicalTeamData(encode(THREE_BOARDS))!
    expect(canonicalTeamData(canonical)).toBe(canonical)

    // Same content, hand-ordered keys (c before m): must produce identical bytes.
    const reordered = encode({
      boards: [{ m: 'arena1', c: [[1, 11, Team.ALLY]] }, { m: 'arena2' }, { m: 'arena3' }].map(
        (board) => (board.c ? { c: board.c, m: board.m } : board),
      ),
      mode: '3v3',
    })
    expect(canonicalTeamData(reordered)).toBe(canonical)
  })

  // Record-level derivations (the type chip) read `m`, and the restore gives a
  // key-less board the default map, so canonical data must say the same.
  it('fills a missing map key with the default map', () => {
    const noKeys = encode({ boards: [{ c: [[1, 11, Team.ALLY]] }, {}, {}], mode: '3v3' })
    const decoded = decodeTeamData(canonicalTeamData(noKeys)!)!
    expect(decoded.boards.map((b) => b.m)).toEqual([
      DEFAULT_MAP_KEY,
      DEFAULT_MAP_KEY,
      DEFAULT_MAP_KEY,
    ])
  })

  it('drops sections the serializer never writes, so the record equals a fresh snapshot', () => {
    const written = encode({ boards: [{ c: [[1, 11, Team.ALLY]], m: 'arena1' }], mode: '1v1' })
    const padded = encode({
      boards: [{ t: [], c: [[1, 11, Team.ALLY]], s: [], y: [], a: [null, null], m: 'arena1' }],
      mode: '1v1',
    })
    const oneArtifact = encode({ boards: [{ a: [3] }], mode: '1v1' })
    expect(canonicalTeamData(padded)).toBe(canonicalTeamData(written))
    expect(canonicalTeamData(canonicalTeamData(padded)!)).toBe(canonicalTeamData(padded))
    expect(decodeTeamData(canonicalTeamData(oneArtifact)!)!.boards[0]!.a).toBeUndefined()
  })
})

describe('naming', () => {
  it('sanitizeName trims, clamps to 60, and rejects empties', () => {
    expect(sanitizeName('  My Team  ')).toBe('My Team')
    expect(sanitizeName('x'.repeat(80))).toHaveLength(60)
    // Cut after a space, and through the middle of an emoji.
    expect(sanitizeName(`${'x'.repeat(59)} yz`)).toBe('x'.repeat(59))
    expect(sanitizeName(`${'x'.repeat(59)}😀`)).toBe('x'.repeat(59))
    expect(sanitizeName('   ')).toBeNull()
    expect(sanitizeName(undefined)).toBeNull()
    expect(sanitizeName(42)).toBeNull()
  })
})

describe('validateSavedTeam', () => {
  const record = (overrides: Record<string, unknown> = {}): Record<string, unknown> => ({
    id: 'id-1',
    name: 'Alpha',
    mode: '3v3',
    data: encode(THREE_BOARDS),
    createdAt: 1,
    updatedAt: 2,
    ...overrides,
  })

  it('rejects unknown modes and count mismatches', () => {
    expect(validateSavedTeam(record({ mode: '9v9' }))).toBeNull()
    // Checked under its own mode first: a remembered check must not stand in
    // for the count.
    expect(validateSavedTeam(record())).not.toBeNull()
    expect(validateSavedTeam(record({ mode: '5v5' }))).toBeNull()
  })

  it('accepts records referencing retired/unknown maps: t tile states are authoritative', () => {
    const valid = validateSavedTeam(
      record({
        data: encode({
          boards: [{ m: 'retired-map', t: [[1, 1]] }, { m: 'arena1' }, { m: 'arena1' }],
        }),
      }),
    )
    expect(valid).not.toBeNull()
  })

  it('rejects structural garbage', () => {
    expect(validateSavedTeam(null)).toBeNull()
    expect(validateSavedTeam('x')).toBeNull()
    expect(validateSavedTeam(record({ id: '' }))).toBeNull()
    expect(validateSavedTeam(record({ name: '  ' }))).toBeNull()
    expect(validateSavedTeam(record({ data: 'garbage' }))).toBeNull()
    expect(
      validateSavedTeam(record({ data: encode({ boards: [null, {}, {}] } as never) })),
    ).toBeNull()
    expect(
      validateSavedTeam(record({ data: encode({ boards: [{ c: {} }, {}, {}] } as never) })),
    ).toBeNull()
  })
})

describe('uniqueName', () => {
  it('truncates the base, not the suffix, at the name cap', () => {
    const long = 'x'.repeat(MAX_NAME_LENGTH)
    const numbered = uniqueName([long], long)
    expect(numbered).toHaveLength(MAX_NAME_LENGTH)
    expect(numbered.endsWith(' - 2')).toBe(true)
  })
})

describe('holdsUnsavedWork', () => {
  const saved = (data: string): SavedTeam => ({
    id: 't1',
    name: 'Team 1',
    mode: '3v3',
    data: canonicalTeamData(data)!,
    createdAt: 0,
    updatedAt: 0,
  })
  const EMPTY: MultiGridState = {
    boards: [{ m: 'arena1' }, { m: 'arena2' }, { m: 'arena3' }],
    mode: '3v3',
  }

  it('is false for boards that match their saved team, whatever the view, and true once edited', () => {
    expect(
      holdsUnsavedWork(encode({ ...THREE_BOARDS, active: 1, d: 3 }), saved(encode(THREE_BOARDS))),
    ).toBe(false)
    const moved = encode({
      ...THREE_BOARDS,
      boards: [{ m: 'arena1', c: [[2, 11, Team.ALLY]] }, { m: 'arena2' }, { m: 'arena3' }],
    })
    expect(holdsUnsavedWork(moved, saved(encode(THREE_BOARDS)))).toBe(true)
  })

  it('without a saved team, is true only for boards holding a unit or an artifact', () => {
    expect(holdsUnsavedWork(encode(THREE_BOARDS), undefined)).toBe(true)
    expect(
      holdsUnsavedWork(
        encode({
          ...EMPTY,
          boards: [{ m: 'arena1', a: [5, null] }, { m: 'arena2' }, { m: 'arena3' }],
        }),
        undefined,
      ),
    ).toBe(true)
    const synergyOnly = encode({ boards: [{ m: 'arena1', y: [[1, 11, Team.ALLY]] }], mode: '1v1' })
    expect(holdsUnsavedWork(synergyOnly, undefined)).toBe(true)
    expect(holdsUnsavedWork(encode(EMPTY), undefined)).toBe(false)
  })
})
