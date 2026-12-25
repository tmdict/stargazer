// @vitest-environment jsdom
import { h, nextTick } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, expect, it } from 'vitest'

import WwwImportReview from '@/components/guide/www/WwwImportReview.vue'
import { buildWwwImportPlan } from '@/lib/pvp/www/wwwImport'
import { heroReading } from '../fixtures/heroReading'
import { game, shot } from '../fixtures/matchup'
import { mountInPage, unmountAll } from '../fixtures/mount'

afterEach(unmountAll)

// Guards a bug: a card's cell in its game, which leaves the confirm buttons to
// the cell among the ones to check, also dropped a pick of the level it showed.
it('confirms a level in doubt picked again on the card in its game', async () => {
  setActivePinia(createPinia())
  const panel = game(1)
  const cell = heroReading(11, { paragon: 4, refinement: 3 })
  panel.blue.cards![0] = { ...cell, refinement: { ...cell.refinement, sure: false } }
  const answers: [string, number][] = []
  mountInPage({
    render: () =>
      h(WwwImportReview, {
        plan: buildWwwImportPlan([shot('a', [panel])]),
        shots: [],
        onSetLevel: (_cards: unknown, field: string, level: number) => answers.push([field, level]),
      }),
  })

  const inGame = document.querySelector('.game')!
  expect(inGame.querySelector('.confirm-choice')).toBeNull()
  inGame.querySelector<HTMLButtonElement>('.upill.editable')!.click()
  await nextTick()
  document.querySelector<HTMLButtonElement>('.level-choice[aria-label="Refinement 3"]')!.click()
  expect(answers).toEqual([['refinement', 3]])
})
