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
  said: {
    paragon: { level: 4, sure: true, answered: false },
    refinement: { level: 4, sure: true, answered: false },
  },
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

  it('asks heroes that ask the same level as one question, answered for all or opened one by one', async () => {
    setActivePinia(createPinia())
    const asking = (characterId: number, paragon: number): RosterImportPlan['entries'][number] => {
      const cards = [
        {
          ...card('a', `r1c${characterId}`),
          characterId,
          paragon,
          refinement: 0,
          state: 'paragon' as const,
          doubtful: ['paragon' as const],
          asked: ['paragon' as const],
        },
      ]
      return { characterId, cards, paragon, refinement: 0, issues: [], check: true }
    }
    const plan = ref<RosterImportPlan>({
      ...planOf([]),
      entries: [asking(5, -7), asking(6, -7), asking(7, -5)],
    })
    const answers: [number, string, number][] = []
    mountInPage({
      render: () =>
        h(RosterImportReview, {
          plan: plan.value,
          shots,
          onSetLevel: (cards: { key: string }[], field: string, level: number) =>
            answers.push(
              ...cards.map((c): [number, string, number] => [Number(c.key.at(-1)), field, level]),
            ),
        }),
    })
    const question = () => document.querySelector('.hero-group')
    expect(question()!.querySelectorAll('.group-card')).toHaveLength(2)
    expect(document.querySelectorAll('.cell')).toHaveLength(1)

    question()!.querySelector<HTMLButtonElement>('.confirm-choice')!.click()
    expect(answers).toEqual([
      [5, 'paragon', -7],
      [6, 'paragon', -7],
    ])

    question()!.querySelector<HTMLButtonElement>('.question-open')!.click()
    await nextTick()
    expect(question()).toBeNull()
    expect(document.querySelectorAll('.cell')).toHaveLength(3)

    // Heroes a later screenshot adds are asked together, the opened ones still singly.
    plan.value = { ...plan.value, entries: [...plan.value.entries, asking(8, -7), asking(9, -7)] }
    await nextTick()
    expect(question()!.querySelectorAll('.group-card')).toHaveLength(2)
    expect(document.querySelectorAll('.cell')).toHaveLength(3)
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
