import { describe, expect, it } from 'vitest'

import { useMechanicPicks } from '@/composables/useMechanicPicks'
import { ENERGY_KEY } from '@/lib/mechanics'
import { tagVocabulary } from '@/lib/tags'

describe('useMechanicPicks', () => {
  const vocabulary = tagVocabulary([{ tags: { 'temp-buff': [{ ultimate: 1 }] } }], () => 'word')

  it('holds the energy filter beside tags, and a hero has to satisfy both', () => {
    const { picks, toggle, setEnergy, matches } = useMechanicPicks(vocabulary)
    const buffer = { tags: { 'temp-buff': [{ ultimate: 1 }] }, energy: [400, 200] }

    toggle('temp-buff')
    toggle(ENERGY_KEY)
    expect(picks.value).toEqual([{ tag: 'temp-buff', mods: [] }, { energyAbove: 500 }])
    expect(matches(buffer)).toBe(true)
    expect(matches({ ...buffer, tags: {} })).toBe(false)

    // A new value picks the filter.
    toggle(ENERGY_KEY)
    setEnergy(600)
    expect(picks.value[1]).toEqual({ energyAbove: 600 })
    expect(matches(buffer)).toBe(false)
  })

  // The guide shows a tag that a hero has without the picked modifiers as not
  // picked, and a press on it adds it.
  it('widens a tag picked with modifiers when it is added again, in its place', () => {
    const { picks, toggle, toggleModifier, add } = useMechanicPicks(vocabulary)
    toggle('temp-buff')
    toggleModifier('temp-buff', 'ally')
    toggle(ENERGY_KEY)
    add('temp-buff')
    expect(picks.value[0]).toEqual({ tag: 'temp-buff', mods: [] })
  })
})
