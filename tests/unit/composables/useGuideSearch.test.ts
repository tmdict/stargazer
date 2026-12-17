import { ref } from 'vue'
import { describe, expect, it } from 'vitest'

import { useGuideSearch } from '@/composables/useGuideSearch'
import { loadSkillLocale } from '@/utils/skillLocale'

describe('useGuideSearch', () => {
  it('finds a term or a page by the start of a word in its name', async () => {
    await loadSkillLocale('en')
    const find = (query: string) => useGuideSearch(ref(query), ref('en')).value

    expect(find('stun').terms.map((match) => match.term.key)).toEqual(['stun'])
    // A hero's name half typed: "Silenced" holds these letters and stays out.
    expect(find('len').terms).toEqual([])
    expect(find('shop').pages.map((match) => match.entry.key)).toEqual([
      'guide-hd-shop',
      'guide-hd-shop-probability',
    ])
  })
})
