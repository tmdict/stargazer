import { ref } from 'vue'
import { describe, expect, it } from 'vitest'

import { matchCharacterNames, useSkillSearch } from '@/composables/useSkillSearch'
import { hasSkillLocale, loadSkillLocale } from '@/utils/skillLocale'

// First in the file: no corpus is warm yet. Skill text loads on demand, and
// the pickers' name search must not wait for it.
describe('name search', () => {
  it('finds a hero by name before any skill text has loaded', () => {
    expect(matchCharacterNames('rowan')).toEqual(new Set(['rowan']))
  })

  it("finds an Honor Duel creature, which has no skill page, by any site language's name", () => {
    expect(matchCharacterNames('sandbeast')).toEqual(new Set(['sandbeast-king']))
    expect(matchCharacterNames('尖刺猪')).toEqual(new Set(['sandbeast-king']))
  })
})

// Runs over the skill text in the data pack, so it is skipped without one. pt
// is loaded explicitly because it holds the known cross-language collision:
// Alsa's pt kit ("rolando", "Pedregulho Rolante") text-matches the query
// "rolan". The query ref is never mutated, so the composable's warm-all watcher
// stays quiet and the test controls exactly which locales are warm.
describe.skipIf(!hasSkillLocale('rolan'))('useSkillSearch ranking', () => {
  it('ranks a hero-name match above heroes with text-only hits', async () => {
    await loadSkillLocale('en')
    await loadSkillLocale('pt')

    const results = useSkillSearch(ref('rolan'), ref('en'), ref('en')).value
    expect(results![0]!.slug).toBe('rolan')
    expect(results![0]!.hits[0]!.loc).toBe('name')

    // The collision hero still surfaces, below the name tier.
    expect(results!.some((r) => r.slug === 'alsa')).toBe(true)

    // Whole-list invariant: no text-only result precedes a name-matched one.
    const tiers = results!.map((r) => (r.hits[0]!.loc === 'name' ? 1 : 0))
    expect(tiers).toEqual([...tiers].sort((a, b) => b - a))
  })

  // Guards a bug that happened: with the site in English, "stun" put a hero
  // first for the German word "Rüstungszerschlagung" in his skill text.
  it("ranks a match in the reader's language above another language's", async () => {
    await loadSkillLocale('de')

    const results = useSkillSearch(ref('stun'), ref('en'), ref('en')).value!
    const own = results.map((r) => r.hits.some((hit) => hit.locale === 'en'))
    expect(own).toContain(false)
    expect(own).toEqual([...own].sort((a, b) => Number(b) - Number(a)))
  })
})
