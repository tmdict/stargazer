import { describe, expect, it } from 'vitest'

import { withCrest, withTopEdge } from '@/lib/import/card/levels'
import type {
  CrestReading,
  FrameFamilyReading,
  HeroReading,
  TierReading,
} from '@/lib/import/card/types'
import { heroReading } from '../../../fixtures/heroReading'

// A card read at P0, P2 next by `lead`, with a star row at `refinement`, full from
// R0 up.
const card = (lead: number, refinement = 1, starsSure = true): HeroReading => {
  const reading = heroReading(1, { refinement })
  return {
    ...reading,
    paragon: { level: 0, score: 0.7, runnerUp: 0.7 - lead, sure: false },
    refinement: { ...reading.refinement, full: refinement >= 0, sure: starsSure },
  }
}
const levels = (lead: number) => [0.7, 0.4, 0.7 - lead, 0.4, 0.4]

const PARAGON: FrameFamilyReading = { family: 'paragon', sure: true }
const IN_DOUBT: FrameFamilyReading = { family: 'paragon', sure: false }
const BELOW: FrameFamilyReading = { family: 'below', sure: true }
const EPIC: TierReading = { level: -7, sure: true }

// A card's levels as "P2 R1", with ? on each one in doubt.
const levelsOf = ({ paragon, refinement }: HeroReading): string =>
  `P${paragon.level}${paragon.sure ? '' : '?'} R${refinement.level}${refinement.sure ? '' : '?'}`

const read = (
  lead: number,
  crest: CrestReading,
  frame = PARAGON,
  refinement = 1,
  tier = EPIC,
): string => levelsOf(withCrest(card(lead, refinement), frame, crest, levels(lead), tier))

describe('withCrest', () => {
  it('settles a level the frame match and crest agree on when either is clear', () => {
    expect(read(0.05, { level: 0, sure: false })).toBe('P0 R1')
    expect(read(0.01, { level: 0, sure: true })).toBe('P0 R1')
    expect(read(0.01, { level: 0, sure: false })).toBe('P0? R1')
  })

  it('takes a sure crest over a close match and leaves any other disagreement in doubt', () => {
    expect(read(0.01, { level: 2, sure: true })).toBe('P2 R1')
    expect(read(0.05, { level: 2, sure: true })).toBe('P0? R1')
    expect(read(0.05, { level: 2, sure: false })).toBe('P0? R1')
  })

  it('takes a card in doubt of its family as S+ by a row no lower tier allows', () => {
    expect(read(0.05, { level: 0, sure: true }, IN_DOUBT, 0)).toBe('P0 R0')
    expect(read(0.05, { level: 0, sure: true }, IN_DOUBT, -1)).toBe('P0 R-1')
    expect(read(0.05, { level: 1, sure: true }, IN_DOUBT, 0)).toBe('P0? R0?')
    // Four stars are as many as Supreme allows.
    expect(read(0.05, { level: 0, sure: true }, IN_DOUBT, -2)).toBe('P0? R-2?')
    // Found on a roster: an Epic card whose headwear's white sparkles read as
    // a sure R0 row was taken for S+, its frame leaning below S+ but in doubt.
    const leaningBelow = { family: 'below', sure: false } as const
    expect(read(0.05, { level: 0, sure: true }, leaningBelow, 0)).toBe('P-7? R0?')
  })

  it('gives a card below S+ its tier, with only the stars the tier allows', () => {
    expect(read(0.05, { level: 0, sure: true }, BELOW, -3)).toBe('P-7 R0')
    const supreme = { level: -1, sure: true }
    expect(read(0.05, { level: 0, sure: true }, BELOW, -3, supreme)).toBe('P-1 R-3')
    expect(read(0.05, { level: 0, sure: true }, BELOW, 0, supreme)).toBe('P-1? R-2?')
    expect(read(0.05, { level: 0, sure: true }, BELOW, -3, { level: -7, sure: false })).toBe(
      'P-7? R0?',
    )
  })

  it('leaves a tier in doubt that the star row does not bear out', () => {
    const crest = { level: 0, sure: true }
    const supreme = { level: -1, sure: true }
    // A full row beside a tier with no EX weapon, and a row in doubt beside one with.
    expect(read(0.05, crest, BELOW, 0)).toBe('P-7? R0?')
    const doubtfulRow = withCrest(card(0.05, -3, false), BELOW, crest, levels(0.05), supreme)
    expect(levelsOf(doubtfulRow)).toBe('P-1? R-3?')
    // A crest sure of P0 under a refined row is no bare S+ card.
    expect(read(0.05, crest, IN_DOUBT, 2)).toBe('P0? R2?')
  })
})

describe('withTopEdge', () => {
  // A card whose frame matches P3 best and `next` by `lead` less.
  const read = (lead: number, edge: { level: number; lead: number }, next = 0) =>
    withTopEdge(
      {
        ...heroReading(1),
        paragon: { level: 3, score: 0.8, runnerUp: 0.8 - lead, sure: lead >= 0.02 },
      },
      edge,
      [0.6, 0.6, 0.6, 0.8, 0.3].map((score, level) => (level === next ? 0.8 - lead : score)),
    ).paragon

  it('settles a match too close to call by a clear edge, and only by one', () => {
    expect(read(0.005, { level: 3, lead: 0.3 })).toMatchObject({ level: 3, sure: true })
    expect(read(0.005, { level: 0, lead: 0.3 })).toMatchObject({ level: 0, sure: true })
    expect(read(0.005, { level: 0, lead: 0.05 })).toMatchObject({ level: 3, sure: false })
  })

  it('settles nothing by an edge naming a level the match is far from', () => {
    expect(read(0.005, { level: 1, lead: 0.3 })).toMatchObject({ level: 3, sure: false })
  })

  // A P4 card's edge can look like any of the others' as clearly as their own.
  it('settles nothing by the edge when the match is as close to P4', () => {
    expect(read(0.005, { level: 3, lead: 0.3 }, 4)).toMatchObject({ level: 3, sure: false })
  })

  it('leaves a level in doubt when a clear match and a clear edge disagree', () => {
    expect(read(0.1, { level: 0, lead: 0.3 })).toMatchObject({ level: 3, sure: false })
    expect(read(0.1, { level: 0, lead: 0.05 })).toMatchObject({ level: 3, sure: true })
  })
})
