import { describe, expect, it } from 'vitest'

import { ATTR_PARAGON, ATTR_REFINEMENT } from '@/lib/characters/attributes'
import type { FrameFamily, HeroReading } from '@/lib/import/card/types'
import type { CellOverride } from '@/lib/import/review'
import type { RosterSlot } from '@/lib/import/screens/roster/types'
import { buildRosterImportPlan, type RosterShotInput } from '@/lib/rosterImport'
import { heroReading } from '../fixtures/heroReading'

// A slot at a key: h1 to h5 for the Hands, row.col down the grid.
const card = (
  key: string,
  cell: HeroReading | null,
  family: FrameFamily = 'paragon',
): RosterSlot => {
  const hands = key.startsWith('h')
  const [row, col] = hands
    ? [-1, Number(key.slice(1)) - 1]
    : key.split('.').map((n) => Number(n) - 1)
  return {
    row: row!,
    col: col!,
    hands,
    box: { x: 0, y: 0, w: 1, h: 1 },
    kind: cell ? 'card' : 'clipped',
    inView: 1,
    frame: cell ? { family, sure: true } : null,
    cell,
  }
}

const shot = (
  id: string,
  slots: RosterSlot[],
  overrides: Record<string, CellOverride> = {},
): RosterShotInput => ({ id, reading: { grid: null, slots }, overrides })

const levels = (paragon: number, refinement: number) => ({
  ...(paragon ? { [ATTR_PARAGON]: paragon } : {}),
  ...(refinement ? { [ATTR_REFINEMENT]: refinement } : {}),
})

describe('buildRosterImportPlan', () => {
  it('takes a hero seen in the Hands of one screenshot and the grid of another once', () => {
    const plan = buildRosterImportPlan([
      shot('a', [
        card('h1', heroReading(7, { paragon: 4, refinement: 2 })),
        card('1.1', heroReading(8)),
      ]),
      shot('b', [card('2.3', heroReading(7, { paragon: 4, refinement: 2 })), card('2.4', null)]),
    ])
    expect(plan.entries.map((e) => [e.characterId, e.cards.length, e.check])).toEqual([
      [7, 2, false],
      [8, 1, false],
    ])
    expect(plan.heroes).toEqual({ 7: levels(4, 2), 8: {} })
    expect(plan.blocked).toBe(false)
  })

  it('asks about a repeat with an unsure card first, without holding back Save', () => {
    const unsure = [
      shot('a', [card('1.1', heroReading(7, { paragon: 2 }))]),
      shot('b', [
        card('1.1', heroReading(9)),
        card('1.2', heroReading(7, { sure: false, paragon: 2 })),
      ]),
    ]
    const plan = buildRosterImportPlan(unsure)
    expect(plan.entries[0]).toMatchObject({ characterId: 7, issues: ['repeat'], check: true })
    expect(plan.blocked).toBe(false)

    const confirmed = [unsure[0]!, { ...unsure[1]!, overrides: { '1.2': { characterId: 7 } } }]
    expect(buildRosterImportPlan(confirmed).entries.map((e) => e.check)).toEqual([false, false])
  })

  it("holds back Save while a hero's cards disagree on its levels, until one is corrected", () => {
    const shots = [
      shot('a', [card('1.1', heroReading(7, { paragon: 3 }))]),
      shot('b', [card('2.1', heroReading(7, { paragon: 2 }))]),
    ]
    const plan = buildRosterImportPlan(shots)
    expect(plan.entries[0]).toMatchObject({ paragon: null, issues: ['levels'], check: true })
    expect(plan.heroes).toEqual({})
    expect(plan.blocked).toBe(true)

    const fixed = buildRosterImportPlan([
      shots[0]!,
      { ...shots[1]!, overrides: { '2.1': { paragon: 3 } } },
    ])
    expect(fixed.heroes).toEqual({ 7: levels(3, 0) })
    expect(fixed.blocked).toBe(false)
  })

  const guess = (cell: HeroReading, ...kinds: ('paragon' | 'refinement')[]): HeroReading => {
    const read = { ...cell }
    if (kinds.includes('paragon')) read.paragon = { ...cell.paragon, sure: false }
    if (kinds.includes('refinement')) read.refinement = { ...cell.refinement, sure: false }
    return read
  }

  it("takes a level in doubt from the hero's other card read surely, and asks nothing about it", () => {
    const plan = buildRosterImportPlan([
      shot('a', [card('1.1', guess(heroReading(7, { paragon: 2, refinement: -1 }), 'refinement'))]),
      shot('b', [card('2.1', heroReading(7, { paragon: 2, refinement: 1 }))]),
      // A tier with no EX weapon says nothing of the stars.
      shot('c', [card('1.1', guess(heroReading(7, { paragon: -7 }), 'paragon'), 'below')]),
    ])
    expect(plan.entries[0]).toMatchObject({ issues: [], check: false })
    expect(plan.heroes).toEqual({ 7: levels(2, 1) })
  })

  // Found when such a hero was saved as Epic with no question.
  it('asks a tier with no EX weapon when another card surely shows a full row of stars', () => {
    const shots = [
      shot('a', [card('1.1', heroReading(7, { paragon: -7 }), 'below')]),
      shot('b', [card('2.1', guess(heroReading(7, { paragon: 3, refinement: 3 }), 'paragon'))]),
    ]
    const plan = buildRosterImportPlan(shots)
    expect(plan.entries[0]!.cards.map((c) => c.doubtful)).toEqual([['paragon'], ['paragon']])
    const answered = (paragon: number) =>
      buildRosterImportPlan(
        shots.map((s, i) => ({ ...s, overrides: { [i ? '2.1' : '1.1']: { paragon } } })),
      )
    expect(answered(-7)).toMatchObject({
      heroes: { 7: levels(-7, 0) },
      entries: [{ check: false }],
    })
    expect(answered(3)).toMatchObject({ heroes: { 7: levels(3, 3) }, entries: [{ check: false }] })
  })

  it('takes no level from a card whose hero is in doubt', () => {
    const plan = buildRosterImportPlan([
      shot('a', [card('1.1', guess(heroReading(7, { paragon: 2 }), 'paragon'))]),
      shot('b', [card('2.1', heroReading(7, { sure: false, paragon: 3 }))]),
    ])
    expect(plan.entries[0]!.cards[0]).toMatchObject({ paragon: 2, doubtful: ['paragon'] })
  })

  // Found when fitting each pair first hid the difference: Save stayed open, and the
  // first case asked nothing.
  it.each([
    ['a pair the game does not allow', heroReading(7, { paragon: 1, refinement: 3 }), 0],
    ['a paragon in doubt', guess(heroReading(7, { paragon: 3, refinement: 3 }), 'paragon'), 1],
  ])('holds back Save when cards are sure of different stars, one with %s', (_, other, stars) => {
    const plan = buildRosterImportPlan([
      shot('a', [card('1.1', heroReading(7, { paragon: 1, refinement: stars }))]),
      shot('b', [card('2.1', other)]),
    ])
    expect(plan.entries[0]!.issues).toEqual(['levels'])
    expect(plan.blocked).toBe(true)
  })

  // Found when the stars picked were cut to the second card's paragon in doubt, so
  // one answer left two levels and held back Save.
  it('gives a hero read on two cards the stars picked for it', () => {
    const picked = { refinement: 2 }
    const plan = buildRosterImportPlan([
      shot('a', [card('1.1', heroReading(7, { paragon: 3 }))], { '1.1': picked }),
      shot('b', [card('2.1', guess(heroReading(7, { paragon: 1 }), 'paragon'))], { '2.1': picked }),
    ])
    expect(plan.heroes).toEqual({ 7: levels(3, 2) })
    expect(plan.blocked).toBe(false)
  })

  it('asks both levels when two cards make a pair the game does not allow', () => {
    const plan = buildRosterImportPlan([
      shot('a', [
        card('1.1', guess(heroReading(7, { paragon: 1, refinement: 1 }), 'refinement')),
        card('1.2', heroReading(8)),
      ]),
      shot('b', [card('2.1', guess(heroReading(7, { paragon: 3, refinement: 3 }), 'paragon'))]),
    ])
    expect(plan.entries[0]).toMatchObject({ characterId: 7, paragon: 1, refinement: 1 })
    expect(plan.entries[0]!.cards.map((c) => c.doubtful)).toEqual([
      ['paragon', 'refinement'],
      ['paragon', 'refinement'],
    ])
  })

  it('holds back Save with one hero on two cards of one screenshot', () => {
    const plan = buildRosterImportPlan([
      shot('a', [card('1.1', heroReading(7)), card('1.2', heroReading(8))], {
        '1.2': { characterId: 7 },
      }),
    ])
    expect(plan.entries[0]).toMatchObject({ characterId: 7, issues: ['twice'] })
    expect(plan.blocked).toBe(true)
  })

  it('drops a card removed in review and lists a card with no hero apart', () => {
    const plan = buildRosterImportPlan([
      shot(
        'a',
        [card('1.1', heroReading(7)), card('1.2', heroReading(8)), card('1.3', heroReading(null))],
        {
          '1.2': { characterId: null },
        },
      ),
    ])
    expect(plan.entries.map((e) => e.characterId)).toEqual([7])
    expect(plan.unnamed.map((c) => [c.key, c.state])).toEqual([['1.3', 'none']])
    expect(plan.heroes).toEqual({ 7: {} })
  })

  it('keeps a settled part among those a card asks about, the hero left out when nobody recognised the card', () => {
    const faint = (cell: HeroReading): HeroReading => ({
      ...cell,
      paragon: { ...cell.paragon, sure: false },
      refinement: { ...cell.refinement, sure: false },
    })
    const plan = buildRosterImportPlan([
      shot('a', [card('1.1', faint(heroReading(7))), card('1.2', faint(heroReading(null)))], {
        '1.1': { paragon: 2 },
        '1.2': { characterId: 8, refinement: 1 },
      }),
    ])
    expect(
      plan.entries.map((e) => [e.characterId, e.cards[0]!.asked, e.cards[0]!.doubtful]),
    ).toEqual([
      [7, ['paragon', 'refinement'], ['refinement']],
      [8, ['paragon', 'refinement'], ['paragon']],
    ])
  })

  it('gives the same plan whichever screenshot is read first', () => {
    const a = shot('a', [card('1.1', heroReading(7, { paragon: 1 })), card('1.2', heroReading(5))])
    const b = shot('b', [
      card('1.1', heroReading(6, { sure: false })),
      card('1.2', heroReading(7, { paragon: 1 })),
    ])
    const strip = (plan: ReturnType<typeof buildRosterImportPlan>) => ({
      ...plan,
      entries: plan.entries.map((e) => ({
        ...e,
        cards: e.cards.map((c) => `${c.shotId}:${c.key}`).sort(),
      })),
    })
    expect(strip(buildRosterImportPlan([b, a]))).toEqual(strip(buildRosterImportPlan([a, b])))
    expect(buildRosterImportPlan([a, b]).entries.map((e) => e.characterId)).toEqual([6, 5, 7])
  })
})
