import { describe, expect, it } from 'vitest'

import { matchChances } from '@/lib/pvp/www/match'

describe('matchChances', () => {
  it('gives the binomial chance of three games or more for five even games', () => {
    // 10 * 0.6^3 * 0.4^2 + 5 * 0.6^4 * 0.4 + 0.6^5
    const match = matchChances([0.6, 0.6, 0.6, 0.6, 0.6])
    expect(match.a).toBeCloseTo(0.68256, 10)
    expect(match.b).toBeCloseTo(0.31744, 10)
    expect(match.draw).toBe(0)
  })

  it('splits a match of mirrored games evenly', () => {
    // Each game against its mirror makes the number of games A wins symmetric
    // about two and a half.
    expect(matchChances([0.9, 0.1, 0.75, 0.25, 0.5]).a).toBeCloseTo(0.5, 10)
  })

  // Guards a bug: with an even number of games a drawn match was counted as
  // Team B's win, so four games at 60% each showed the favourite as the underdog.
  it('keeps a drawn match out of both chances for an even number of games', () => {
    // A: 4 * 0.6^3 * 0.4 + 0.6^4; B: 4 * 0.4^3 * 0.6 + 0.4^4; draw: 6 * 0.6^2 * 0.4^2
    const match = matchChances([0.6, 0.6, 0.6, 0.6])
    expect(match.a).toBeCloseTo(0.4752, 10)
    expect(match.b).toBeCloseTo(0.1792, 10)
    expect(match.draw).toBeCloseTo(0.3456, 10)
  })
})
