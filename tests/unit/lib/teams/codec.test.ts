import { describe, expect, it } from 'vitest'

import { decodeTeamData, encodeTeamData } from '@/lib/teams/codec'
import type { MultiGridState } from '@/lib/teams/gridStateSerializer'

describe('stored-data codec', () => {
  describe('encodeTeamData and decodeTeamData', () => {
    const encodeRaw = (value: unknown): string => encodeTeamData(value as MultiGridState)

    it('sanitizes a crafted invalid season instead of letting it flow', () => {
      const boards = [{ m: 'arena1' }]
      // 1e300 passes Number.isInteger; the upper bound catches it.
      for (const junk of ['banana', -3, 2.5, 1e300]) {
        const decoded = decodeTeamData(encodeRaw({ boards, season: junk }))!
        expect(decoded.season).toBeUndefined()
      }
    })

    // Preview, canonicalization and restore read boards and their rows
    // directly, so a payload of another shape must never decode.
    it('rejects input and payloads of another shape', () => {
      expect(decodeTeamData('!!!invalid!!!')).toBeNull()
      expect(decodeTeamData(encodeRaw(null))).toBeNull()
      for (const boards of [
        undefined,
        'x',
        [null],
        [[1, 2]],
        [{ c: {} }],
        [{ a: {} }],
        [{ a: ['x', null] }],
        [{ t: [5] }],
        [{ t: [null] }],
        [{ u: [[1, 'x', 1, 1]] }],
        [{ m: 3 }],
      ]) {
        expect(decodeTeamData(encodeRaw({ boards }))).toBeNull()
      }
    })
  })
})
