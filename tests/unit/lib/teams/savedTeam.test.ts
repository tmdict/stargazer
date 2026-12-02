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
  it('strips viewer state (active + display flags) and keeps content + mode', () => {
    const raw = encode({ ...THREE_BOARDS, active: 2, d: 127 })
    const canonical = canonicalTeamData(raw)!
    const decoded = decodeTeamData(canonical)!
    expect(decoded.active).toBeUndefined()
    expect(decoded.d).toBeUndefined()
    expect(decoded.mode).toBe('3v3')
    expect(decoded.boards).toEqual(THREE_BOARDS.boards)
  })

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

  it('re-resolves a missing, contradictory, or unknown mode from the board count', () => {
    const noMode = encode({ boards: THREE_BOARDS.boards })
    expect(decodeTeamData(canonicalTeamData(noMode)!)!.mode).toBe('3v3')
    const wrongMode = encode({ boards: THREE_BOARDS.boards, mode: '5v5' })
    expect(decodeTeamData(canonicalTeamData(wrongMode)!)!.mode).toBe('3v3')
    const unknownMode = encode({ boards: THREE_BOARDS.boards, mode: '5v5sl' })
    expect(decodeTeamData(canonicalTeamData(unknownMode)!)!.mode).toBe('3v3')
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

  // The byte-equality guarantee (unsaved-changes compare, import dedupe) rests
  // on canonical `u` rows matching what a fresh serialize of the restored
  // content would emit, so crafted rows must normalize, not survive.
  it('normalizes u rows: drops junk, clamps, dedupes last-wins, sorts', () => {
    const crafted = encode({
      boards: [
        {
          m: 'arena1',
          c: [
            [1, 11, Team.ALLY],
            [2, 12, Team.ALLY],
          ],
          u: [
            [1, 12, 2, 3], // out of comparator order vs the row below
            [1, 11, 99, 4], // unknown attrId
            [3, 11, 1, 4], // team outside {1, 2}
            [1, 11.5, 1, 4], // non-integer characterId
            [1, -2, 1, 4], // negative characterId
            [1, 11, 1, 99], // clamps to max
            [1, 12, 1, 3],
            [1, 12, 1, 0], // duplicate ending at default: row drops
          ],
        },
        { m: 'arena2' },
        { m: 'arena3' },
      ],
      mode: '3v3',
    })
    const decoded = decodeTeamData(canonicalTeamData(crafted)!)!
    expect(decoded.boards[0]!.u).toEqual([
      [1, 11, 1, 4],
      [1, 12, 2, 3],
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

  it('omits u entirely when every row normalizes away', () => {
    const crafted = encode({
      boards: [{ m: 'arena1', u: [[1, 11, 99, 4]] }, { m: 'arena2' }, { m: 'arena3' }],
      mode: '3v3',
    })
    expect(decodeTeamData(canonicalTeamData(crafted)!)!.boards[0]!.u).toBeUndefined()
  })
})

describe('naming', () => {
  it('sanitizeName trims, clamps to 60, and rejects empties', () => {
    expect(sanitizeName('  My Team  ')).toBe('My Team')
    expect(sanitizeName('x'.repeat(80))).toHaveLength(60)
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

  it('accepts a valid record and canonicalizes its data', () => {
    const valid = validateSavedTeam(record({ data: encode({ ...THREE_BOARDS, active: 1, d: 3 }) }))
    expect(valid).not.toBeNull()
    expect(valid!.name).toBe('Alpha')
    expect(valid!.data).toBe(canonicalTeamData(encode(THREE_BOARDS)))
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

  it('is false for boards that match their saved team, whatever the view', () => {
    expect(
      holdsUnsavedWork(encode({ ...THREE_BOARDS, active: 1, d: 3 }), saved(encode(THREE_BOARDS))),
    ).toBe(false)
  })

  it('is true for boards edited since their saved team', () => {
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
    expect(holdsUnsavedWork(encode(EMPTY), undefined)).toBe(false)
  })
})
