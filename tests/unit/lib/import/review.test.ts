import { describe, expect, it } from 'vitest'

import { ATTR_PARAGON, ATTR_REFINEMENT } from '@/lib/characters/attributes'
import { askedParts, doubtfulParts, reviewedAttrs } from '@/lib/import/review'
import { heroReading } from '../../fixtures/heroReading'

describe('doubtfulParts', () => {
  // Found when a tier below S+ was answered for a card read surely at six stars: the
  // pair it left is one the game does not allow, and nothing asked for the stars.
  it('asks a sure refinement when the tier answered allows fewer stars, none with no EX weapon', () => {
    const sixStars = heroReading(1)
    expect(doubtfulParts(sixStars, { paragon: -2 })).toEqual(['refinement'])
    expect(doubtfulParts(sixStars, { paragon: -7 })).toEqual([])
    const twoStars = heroReading(1, { refinement: -4 })
    expect(doubtfulParts(twoStars, { paragon: -2 })).toEqual([])
  })

  // Found when a card read as Epic was corrected to a tier with an EX weapon: the
  // stars saved were the Epic card's none, taken as read.
  it('asks the refinement of a card read at a tier with no EX weapon once its tier is answered', () => {
    const epic = heroReading(1, { paragon: -7 })
    expect(doubtfulParts(epic)).toEqual([])
    expect(doubtfulParts(epic, { paragon: 0 })).toEqual(['refinement'])
    expect(doubtfulParts(epic, { paragon: 0, refinement: -1 })).toEqual([])
  })
})

describe('a refinement above its paragon', () => {
  // Found when P1 picked on a card read surely as P3 R3 saved P1 R3 with no question.
  it('asks the refinement of a card whose paragon was corrected below it', () => {
    const card = heroReading(1, { paragon: 3, refinement: 3 })
    expect(doubtfulParts(card, { paragon: 1 })).toEqual(['refinement'])
    expect(reviewedAttrs(card, { paragon: 1 })).toEqual({ [ATTR_PARAGON]: 1, [ATTR_REFINEMENT]: 1 })
  })

  it('asks both levels when the card was read so, until one answer makes the pair fit', () => {
    const card = heroReading(1, { paragon: 1, refinement: 3 })
    expect(doubtfulParts(card)).toEqual(['paragon', 'refinement'])
    expect(doubtfulParts(card, { paragon: 3 })).toEqual([])
    expect(doubtfulParts(card, { paragon: 1 })).toEqual(['refinement'])
  })
})

describe('askedParts', () => {
  // Found when a tier answered put a sure star row in doubt: the cell kept a button
  // for the hero and the tier and none that named the stars.
  it('keeps the stars a tier answer puts in doubt among the parts asked, answered or not', () => {
    const fourStars = heroReading(1, { sure: false, paragon: -1, refinement: -2 })
    expect(askedParts(fourStars)).toEqual(['hero'])
    expect(askedParts(fourStars, { paragon: -2 })).toEqual(['hero', 'refinement'])
    expect(askedParts(fourStars, { paragon: -2, refinement: -3 })).toEqual(['hero', 'refinement'])
    expect(askedParts(fourStars, { paragon: -7 })).toEqual(['hero'])
  })
})

describe('reviewedAttrs', () => {
  it('cuts the stars read to what a tier answered alone allows', () => {
    const sixStars = heroReading(1)
    expect(reviewedAttrs(sixStars, { paragon: -2 })).toEqual({
      [ATTR_PARAGON]: -2,
      [ATTR_REFINEMENT]: -3,
    })
    expect(reviewedAttrs(sixStars, { paragon: -7 })).toEqual({ [ATTR_PARAGON]: -7 })
  })
})
