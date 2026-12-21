// @vitest-environment jsdom
import { h, nextTick, ref } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, describe, expect, it } from 'vitest'

import RosterImportReview from '@/components/RosterImportReview.vue'
import type { RosterImportShot } from '@/composables/useRosterImport'
import type { HeroReading } from '@/lib/import/card/types'
import type { ReviewedCard } from '@/lib/import/review'
import type { RosterImportPlan } from '@/lib/rosterImport'
import { mountInPage, unmountAll } from '../fixtures/mount'

afterEach(() => {
  unmountAll()
})

const card = (shotId: string, key: string): ReviewedCard => ({
  shotId,
  key,
  cell: { candidates: [] } as unknown as HeroReading,
  characterId: 5,
  paragon: 4,
  refinement: 4,
  state: 'sure',
  doubtful: [],
  asked: [],
  edited: false,
})

const planOf = (cards: ReviewedCard[], check = false): RosterImportPlan => ({
  entries: [{ characterId: 5, cards, paragon: 4, refinement: 4, issues: [], check }],
  confirmable: [],
  unnamed: [],
  heroes: {},
  blocked: false,
})

const shots = [
  { id: 'a', name: 'a.png', cards: {} },
  { id: 'b', name: 'b.png', cards: {} },
] as unknown as RosterImportShot[]

// A pick in the level picker the card's pill opens, opening it unless a
// pick before left it open.
const pickOnPill = async (name: string): Promise<void> => {
  if (!document.querySelector('.level-picker')) {
    document.querySelector<HTMLButtonElement>('.upill.editable')!.click()
    await nextTick()
  }
  document.querySelector<HTMLButtonElement>(`.level-choice[aria-label="${name}"]`)!.click()
}

describe('the roster review', () => {
  // A hero's cell is drawn from its first card, and an earlier screenshot that
  // finishes reading later puts its card first.
  it('keeps the hero picker open when a screenshot read meanwhile puts a card ahead of it', async () => {
    setActivePinia(createPinia())
    const plan = ref(planOf([card('b', 'r1c1')]))
    mountInPage({ render: () => h(RosterImportReview, { plan: plan.value, shots }) })

    document.querySelector<HTMLButtonElement>('.cell-name')!.click()
    await nextTick()
    expect(document.querySelector('.selection-popup')).not.toBeNull()

    plan.value = planOf([card('a', 'r2c3'), card('b', 'r1c1')])
    await nextTick()
    expect(document.querySelector('.selection-popup')).not.toBeNull()
  })

  // Guards a bug: the pill's first step settled the level's doubt, the hero
  // left for the ones read surely, and the next press changed the hero that
  // took its place. A confirm button settles a level in one press, so its hero
  // still leaves.
  it('keeps a hero among the ones to check once the pill, not a confirm button, settles its level', async () => {
    setActivePinia(createPinia())
    const asking: ReviewedCard = {
      ...card('a', 'r1c1'),
      refinement: 0,
      state: 'refinement',
      doubtful: ['refinement'],
      asked: ['refinement'],
    }
    const listed = async (press: () => Promise<void>, refinement: number): Promise<boolean> => {
      const plan = ref(planOf([asking], true))
      mountInPage({ render: () => h(RosterImportReview, { plan: plan.value, shots }) })
      await press()
      plan.value = planOf([{ ...asking, refinement, state: 'sure', doubtful: [], edited: true }])
      await nextTick()
      const stays = document.querySelector('.group-head') !== null
      unmountAll()
      return stays
    }
    expect(await listed(() => pickOnPill('Refinement 1'), 1)).toBe(true)
    expect(
      await listed(
        async () => document.querySelector<HTMLButtonElement>('.cell .confirm-choice')!.click(),
        0,
      ),
    ).toBe(false)
  })

  it('leaves a hero where it is read surely when the card the pill changed went with its screenshot', async () => {
    setActivePinia(createPinia())
    const asking: ReviewedCard = {
      ...card('a', 'r1c1'),
      state: 'refinement',
      doubtful: ['refinement'],
    }
    const plan = ref(planOf([asking], true))
    mountInPage({ render: () => h(RosterImportReview, { plan: plan.value, shots }) })
    const step = () => pickOnPill('Refinement 3')

    await step()
    plan.value = planOf([card('b', 'r1c1')])
    await nextTick()
    await step()
    plan.value = planOf([{ ...card('b', 'r1c1'), edited: true }])
    await nextTick()
    expect(document.querySelector('.group-head')).toBeNull()
  })
})
