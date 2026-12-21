import { describe, expect, it } from 'vitest'

import { decodeLink, encodeLink } from '@/lib/teams/binaryEncoder'
import { bytesToUrlSafe, urlSafeToBytes } from '@/lib/teams/bitCodec'
import type { BoardState, GridState } from '@/lib/teams/gridStateSerializer'

const FLAGS = 0b10110

const arenaLink = (board: BoardState, d = FLAGS): Uint8Array =>
  encodeLink({ mode: 'arena', boards: [board], d })

describe('binaryEncoder', () => {
  describe('encodeLink and decodeLink', () => {
    // A second companion's id needs the upper bits of the character id field.
    it('round-trips an arena board with companion ids', () => {
      const board: BoardState = {
        c: [
          [10, 89, 1],
          [11, 10089, 1],
          [12, 20089, 1], // Zanie's second turret: 2 * COMPANION_ID_OFFSET + 89
        ],
      }
      const decoded = decodeLink(arenaLink(board))
      expect(decoded).toEqual({ mode: 'arena', active: 0, d: FLAGS, boards: [board] })
    })

    it('round-trips a full 45-tile board', () => {
      const board: BoardState = {
        t: Array.from({ length: 45 }, (_, i) => [i + 1, (i % 7) + 1]),
        c: Array.from({ length: 10 }, (_, i) => [i + 1, 100 + i, (i % 2) + 1]),
      }
      expect(decodeLink(arenaLink(board))!.boards[0]).toEqual(board)
    })

    it('clamps the active board into the mode range on both sides', () => {
      const boards: BoardState[] = [{ m: 'arena1' }, { m: 'arena1' }, { m: 'arena1' }]
      expect(decodeLink(encodeLink({ mode: '3v3', boards, active: 9, d: FLAGS }))!.active).toBe(2)
    })

    it('pads or trims a board list that disagrees with the mode', () => {
      const decoded = decodeLink(encodeLink({ mode: '3v3', boards: [{ m: 'arena1' }], d: FLAGS }))
      expect(decoded!.boards).toEqual([{ m: 'arena1' }, {}, {}])
    })

    it('encodes an unregistered map key as none, keeping the board content', () => {
      const decoded = decodeLink(
        encodeLink({ mode: '1v1', boards: [{ m: 'retired-map', t: [[1, 1]] }], d: FLAGS }),
      )
      expect(decoded!.boards[0]).toEqual({ t: [[1, 1]] })
    })
  })

  describe('strict decoding', () => {
    // Hand-assembled v2 bit streams (LSB-first, like BitWriter).
    const v2Bytes = (build: (push: (value: number, count: number) => void) => void): Uint8Array => {
      const bits: number[] = []
      const push = (value: number, count: number): void => {
        for (let i = 0; i < count; i++) bits.push((value >> i) & 1)
      }
      build(push)
      const bytes: number[] = []
      for (let i = 0; i < bits.length; i += 8) {
        let byte = 0
        for (let j = 0; j < 8 && i + j < bits.length; j++) byte |= bits[i + j]! << j
        bytes.push(byte)
      }
      return new Uint8Array(bytes)
    }

    it('rejects an unknown mode id', () => {
      const bytes = v2Bytes((push) => {
        push(7, 3) // unregistered mode
        push(0, 3)
        push(0, 8)
        push(0, 6)
        push(0, 8)
      })
      expect(decodeLink(bytes)).toBeNull()
    })

    it('rejects an unknown map id', () => {
      const bytes = v2Bytes((push) => {
        push(0, 3) // arena
        push(0, 3)
        push(0, 8)
        push(63, 6) // unregistered map
        push(0, 8)
      })
      expect(decodeLink(bytes)).toBeNull()
    })

    // The encoder never writes an empty section (validation drops them), and
    // arena boards never carry a map. Without these two rejections a minimal
    // parse fits inside a few foreign bytes, so short v1 payloads misread as
    // plausible near-empty v2 links.
    it('rejects a zero-count section', () => {
      const bytes = v2Bytes((push) => {
        push(0, 3) // arena
        push(0, 3)
        push(0, 8)
        push(0, 6)
        push(0x20, 8) // upgrades section present
        push(0, 6) // ...with zero rows
      })
      expect(decodeLink(bytes)).toBeNull()
    })

    // An upgrade row on its own: team ally, character 11, then id and value.
    const upgradeRows = (rows: [attrId: number, value: number][]) =>
      v2Bytes((push) => {
        push(0, 3) // arena
        push(0, 3)
        push(0, 8)
        push(0, 6)
        push(0x20, 8) // upgrades section present
        push(rows.length, 6)
        for (const [attrId, value] of rows) {
          push(0, 1)
          push(11, 16)
          push(attrId, 6)
          push(value, 4)
        }
      })

    // The writer sends a level below zero as how far below, under id 4 or 5,
    // and never as 0, past the lowest level, or beside the level's own row.
    it('rejects a level below zero the writer never sends', () => {
      expect(decodeLink(upgradeRows([[4, 12]]))!.boards[0]!.u).toEqual([[1, 11, 1, -12]])
      expect(decodeLink(upgradeRows([[4, 0]]))).toBeNull()
      expect(decodeLink(upgradeRows([[5, 6]]))).toBeNull()
      expect(
        decodeLink(
          upgradeRows([
            [1, 2],
            [4, 1],
          ]),
        ),
      ).toBeNull()
    })

    it('rejects an arena board carrying a map id', () => {
      const bytes = v2Bytes((push) => {
        push(0, 3) // arena
        push(0, 3)
        push(0, 8)
        push(1, 6) // arena1 — legal for team modes, never for arena
        push(0, 8)
      })
      expect(decodeLink(bytes)).toBeNull()
    })

    it('strips a crafted map from an arena board on encode', () => {
      const decoded = decodeLink(arenaLink({ m: 'arena1', t: [[1, 1]] }))
      expect(decoded!.boards[0]).toEqual({ t: [[1, 1]] })
    })

    // A team mode's boards take their buffs from the mode's map list, so only
    // the Arena board carries buff tiles.
    it("rejects a team mode's board carrying buff tiles", () => {
      const bytes = v2Bytes((push) => {
        push(1, 3) // 1v1
        push(0, 3)
        push(0, 8)
        push(1, 6) // arena1
        push(0x80, 8) // buff tiles section present
        push(1, 6)
        push(3, 6) // tile 3
        push(1, 6) // buff 1
      })
      expect(decodeLink(bytes)).toBeNull()
    })

    it("strips crafted buff tiles from a team mode's board on encode", () => {
      const decoded = decodeLink(
        encodeLink({ mode: '1v1', d: FLAGS, boards: [{ m: 'arena1', b: [[3, 1]] }] }),
      )
      expect(decoded!.boards[0]).toEqual({ m: 'arena1' })
    })

    it('rejects a buff id the registry lacks', () => {
      const bytes = v2Bytes((push) => {
        push(0, 3) // arena
        push(0, 3)
        push(0, 8)
        push(0, 6)
        push(0x80, 8) // buff tiles section present
        push(1, 6)
        push(3, 6) // tile 3
        push(63, 6) // no such buff
      })
      expect(decodeLink(bytes)).toBeNull()
    })

    it('rejects buff rows out of tile order, which two rows for one tile are', () => {
      const bytes = v2Bytes((push) => {
        push(0, 3) // arena
        push(0, 3)
        push(0, 8)
        push(0, 6)
        push(0x80, 8) // buff tiles section present
        push(2, 6)
        push(3, 6) // tile 3
        push(1, 6)
        push(3, 6) // tile 3 again
        push(2, 6)
      })
      expect(decodeLink(bytes)).toBeNull()
    })

    // The full-consumption rule: trailing content beyond the mode's boards
    // means the payload is not a v2 link, however plausible its prefix.
    it('rejects trailing bytes after a valid payload', () => {
      const valid = arenaLink({ t: [[1, 1]] })
      const padded = new Uint8Array([...valid, 0xff])
      expect(decodeLink(valid)).not.toBeNull()
      expect(decodeLink(padded)).toBeNull()
    })

    it('rejects truncated payloads and empty input', () => {
      const valid = arenaLink({ c: [[2, 100, 1]] })
      expect(decodeLink(valid.slice(0, valid.length - 1))).toBeNull()
      expect(decodeLink(new Uint8Array())).toBeNull()
      expect(decodeLink(new Uint8Array([0]))).toBeNull()
    })

    // Bytes in another format must decode to null, so an old link shows as
    // invalid.
    it('rejects v1 payloads (the retired binary format)', () => {
      const V1_GOLDEN = '2sAWgYoJZAAMZIBK2olBikMC'
      const V1_GOLDEN_SECTIONS = 'iUyBBDIAcchIBgAIyAACigwgDA'
      expect(decodeLink(urlSafeToBytes(V1_GOLDEN)!)).toBeNull()
      expect(decodeLink(urlSafeToBytes(V1_GOLDEN_SECTIONS)!)).toBeNull()
    })

    it('rejects JSON multi payloads', () => {
      const json = new TextEncoder().encode(
        JSON.stringify({ boards: [{ m: 'arena1', c: [[1, 11, 1]] }], mode: '1v1' }),
      )
      expect(decodeLink(json)).toBeNull()
    })
  })

  describe('wire format', () => {
    /* Shared URLs embed this exact format: a change to bit layout, field
     * order, section order, or the URL-safe alphabet silently breaks every
     * existing link. If these fail, the encoding changed and old URLs no
     * longer decode. */
    const GOLDEN_ARENA_BOARD: BoardState = {
      t: [
        [1, 2],
        [5, 3],
      ],
      c: [
        [2, 100, 1],
        [6, 200, 2],
        [10, 10089, 1],
      ],
      a: [3, 18],
      s: [[7, 2, 2]],
      y: [[9, 3, 1]],
      u: [
        [1, 100, 1, 4],
        [2, 200, 2, 3],
      ],
    }
    const GOLDEN_ARENA_ENCODED = 'gAXwIwQqNghkAAxkgEraiUGKQ0YyAEBABhBQZABhAA'

    const GOLDEN_TEAMS_LINK = {
      mode: '3v3',
      active: 1,
      d: 0b10110,
      boards: [
        { m: 'arena1', c: [[1, 11, 1]], u: [[1, 11, 1, 4]] },
        { m: 'arena2', t: [[4, 5]] },
        { m: 'preset-sr1' },
      ] as BoardState[],
    }
    const GOLDEN_TEAMS_ENCODED = 'i0UgEgQLAAILAAEJAQHRBQA'

    it('encodes the golden arena link to the frozen string', () => {
      expect(bytesToUrlSafe(arenaLink(GOLDEN_ARENA_BOARD, 0b10110))).toBe(GOLDEN_ARENA_ENCODED)
    })

    it('decodes the frozen arena string back to the golden state', () => {
      const decoded = decodeLink(urlSafeToBytes(GOLDEN_ARENA_ENCODED)!)
      expect(decoded).toEqual({
        mode: 'arena',
        active: 0,
        d: 0b10110,
        boards: [GOLDEN_ARENA_BOARD],
      })
    })

    const GOLDEN_BUFF_BOARD: BoardState = {
      t: [
        [3, 1],
        [17, 1],
      ],
      b: [
        [3, 1],
        [17, 2],
      ],
    }
    const GOLDEN_BUFF_ENCODED = 'gAUQKAyJIgxBJAA'

    it('encodes and decodes the golden buff tiles link as the frozen string', () => {
      expect(bytesToUrlSafe(arenaLink(GOLDEN_BUFF_BOARD, 0b10110))).toBe(GOLDEN_BUFF_ENCODED)
      expect(decodeLink(urlSafeToBytes(GOLDEN_BUFF_ENCODED)!)!.boards).toEqual([GOLDEN_BUFF_BOARD])
    })

    it('encodes the golden teams link to the frozen string', () => {
      expect(bytesToUrlSafe(encodeLink(GOLDEN_TEAMS_LINK))).toBe(GOLDEN_TEAMS_ENCODED)
    })

    it('decodes the frozen teams string back to the golden link', () => {
      expect(decodeLink(urlSafeToBytes(GOLDEN_TEAMS_ENCODED)!)).toEqual(GOLDEN_TEAMS_LINK)
    })
  })

  // Encoding validates first, so these read what a link keeps of a board.
  describe('encoding invalid entries', () => {
    const roundTrip = (board: GridState): BoardState =>
      decodeLink(arenaLink(board as BoardState))!.boards[0]!

    it('passes a valid state through and strips invalid entries', () => {
      const valid: GridState = {
        t: [
          [1, 2],
          [5, 3],
        ],
        c: [[2, 100, 1]],
        a: [2, 4],
      }
      expect(roundTrip(valid)).toEqual(valid)

      const state: GridState = {
        t: [
          [0, 2],
          [64, 3],
          [1, 2],
        ], // Invalid: 0 and 64
        c: [
          [1, 70000, 1],
          [2, 100, 1],
        ], // Invalid: charId > 65535
      }
      const result = roundTrip(state)
      expect(result).toEqual({
        t: [[1, 2]],
        c: [[2, 100, 1]],
      })
    })

    it('keeps one known buff per tile, in tile order', () => {
      const result = roundTrip({
        b: [
          [17, 2],
          [3, 63], // no such buff
          [17, 1], // tile 17 again
          [3, 1],
        ],
      })
      expect(result).toEqual({
        b: [
          [3, 1],
          [17, 2],
        ],
      })
    })

    it('nulls out-of-range artifact IDs instead of truncating them', () => {
      const result = roundTrip({ a: [64, 18] })
      expect(result).toEqual({ a: [null, 18] })
    })

    // Every count field caps at its width: an oversized crafted list would
    // otherwise wrap the encoded count and desync the decoder.
    it.each([
      ['tiles', { t: Array.from({ length: 64 }, (_, i) => [(i % 63) + 1, 1]) }, 't', 63],
      [
        'characters',
        { c: Array.from({ length: 64 }, (_, i) => [(i % 63) + 1, 100 + i, (i % 2) + 1]) },
        'c',
        63,
      ],
      [
        'phantimals',
        { s: Array.from({ length: 16 }, (_, i) => [i + 1, (i % 15) + 1, 1]) },
        's',
        15,
      ],
      [
        'upgrades',
        { u: Array.from({ length: 64 }, (_, i) => [(i % 2) + 1, i + 1, 1, 3]) },
        'u',
        63,
      ],
    ])('caps %s at the count field maximum', (_, state, key, max) => {
      expect(roundTrip(state as GridState)[key as keyof GridState]).toHaveLength(max as number)
    })

    // A value past the registry range must clamp before writeBits sees it: the
    // 4-bit field would otherwise truncate (17 → 1), corrupting the wire.
    it('normalizes upgrade rows: drops junk teams/attrIds, clamps values, dedupes last-wins', () => {
      const state: GridState = {
        u: [
          [3, 11, 1, 2], // team outside {1, 2}
          [1, 11, 99, 2], // unknown attrId
          [1, 11, 1, 17], // clamps to registry max
          [1, 12, 2, 3],
          [1, 12, 2, 0], // duplicate ending at default: row drops
          [1, 57, 3, 9], // skill mode clamps to Dunlingr's last mode
          [1, 12, 3, 1], // skill mode on a hero without modes drops
        ],
      }
      expect(roundTrip(state).u).toEqual([
        [1, 11, 1, 4],
        [1, 57, 3, 1],
      ])
    })

    it('validates synergy entries before capping', () => {
      const good: number[][] = Array.from({ length: 20 }, (_, i) => [i + 1, 100 + i, 1])
      const bad: number[][] = [
        [0, 50, 1],
        [1, 0, 1],
        [1, 70000, 1],
        [1, 50, 3],
      ]
      const validated = roundTrip({ y: [...bad, ...good] })
      expect(validated.y).toHaveLength(15)
      expect(validated.y![0]).toEqual([1, 100, 1])
    })

    it('handles invalid structure types', () => {
      // Invalid tile structure
      expect(roundTrip({ t: 'invalid' } as unknown as GridState)).toEqual({})
      expect(roundTrip({ t: null } as unknown as GridState)).toEqual({})

      // Invalid character structure
      expect(roundTrip({ c: 'invalid' } as unknown as GridState)).toEqual({})
      expect(roundTrip({ c: [[1, 2]] } as unknown as GridState)).toEqual({}) // Missing team

      // Invalid artifact structure
      expect(roundTrip({ a: [1] } as unknown as GridState)).toEqual({}) // Not exactly 2 elements
      expect(roundTrip({ a: [1, 2, 3] } as unknown as GridState)).toEqual({}) // Too many elements
      expect(roundTrip({ a: 'invalid' } as unknown as GridState)).toEqual({})
    })
  })

  describe('URL-safe encoding', () => {
    it('converts bytes to URL-safe and back', () => {
      const bytes = new Uint8Array([255, 254, 253])
      const urlSafe = bytesToUrlSafe(bytes)
      expect(urlSafe).toMatch(/^[A-Za-z0-9_-]*$/) // URL-safe characters only

      const decoded = urlSafeToBytes(urlSafe)
      expect(decoded).toEqual(bytes)
    })

    it('returns null for strings outside the URL-safe alphabet', () => {
      expect(urlSafeToBytes('abc!def')).toBeNull()
      expect(urlSafeToBytes('with space')).toBeNull()
    })
  })
})
