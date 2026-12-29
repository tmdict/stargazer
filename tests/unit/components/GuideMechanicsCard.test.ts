// @vitest-environment jsdom
import { h } from 'vue'
import { createPinia } from 'pinia'
import { afterEach, expect, it } from 'vitest'

import GuideMechanicsCard from '@/components/guide/GuideMechanicsCard.vue'
import { loadCharacters } from '@/lib/dataLoader'
import { tagVocabulary } from '@/lib/tags'
import { mountInPage, unmountAll } from '../fixtures/mount'

afterEach(unmountAll)

// Guards a bug that happened: every skill with the picked tag was lit, whatever
// the modifiers. The hero synergy among them has no chip and still counts.
it('lights only the skills that carry a pick with all its modifiers', () => {
  const hero = {
    ...loadCharacters()[0],
    tags: {
      debuff: [
        { ultimate: 1, mods: ['global'] },
        { ex: 1, mods: ['eryndor', 'global'] },
      ],
    },
  }
  const vocabulary = tagVocabulary([hero], (mod) => (mod === 'eryndor' ? 'hero' : 'word'))
  const page = mountInPage(
    {
      render: () =>
        h(GuideMechanicsCard, {
          entry: hero,
          vocabulary,
          picks: [{ tag: 'debuff', mods: ['eryndor', 'global'] }],
          lang: 'en',
        }),
    },
    createPinia(),
  )
  const lit = [...page.querySelectorAll('.skill')].map((skill) =>
    skill.querySelector('button')?.getAttribute('aria-pressed'),
  )
  expect(lit).toEqual(['false', 'true'])
})
