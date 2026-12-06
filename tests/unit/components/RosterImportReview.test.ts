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
  edited: false,
})

const planOf = (cards: ReviewedCard[]): RosterImportPlan => ({
  entries: [{ characterId: 5, cards, paragon: 4, refinement: 4, issues: [], check: false }],
  confirmable: [],
  unnamed: [],
  heroes: {},
  blocked: false,
})

const shots = [
  { id: 'a', name: 'a.png', cards: {} },
  { id: 'b', name: 'b.png', cards: {} },
] as unknown as RosterImportShot[]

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
})
