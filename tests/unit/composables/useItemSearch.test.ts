import { ref } from 'vue'
import { expect, it } from 'vitest'

import { useItemSearch } from '@/composables/useItemSearch'
import { HONOR_DUEL_IN_PACK } from '@/lib/hd/pack'
import { loadSkillItems } from '@/utils/skillItems'

// The query is never changed, so the search asks for no language of its own.
const find = (query: string): string[] =>
  useItemSearch(ref(query), ref('en'), ref('en'), ref(true)).value.map(({ item }) => item.slug)

// Two letters are the length at which names alone are searched.
it('finds a name by the start of one of its words, and not by letters inside one', () => {
  expect(find('st')).toContain('starshard')
  expect(find('ar')).not.toContain('starshard')
})

it.runIf(HONOR_DUEL_IN_PACK)('finds an Honor Duel item by its name and by its text', async () => {
  await loadSkillItems('hd-equipment', 'en')
  expect(find('iron medal')).toEqual(['iron-medal'])
  expect(find('chance of receiving a critical strike')).toContain('iron-medal')
})
