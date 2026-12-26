import { describe, expect, it } from 'vitest'

import { fromMechanicQuery, toMechanicQuery, type MechanicPick } from '@/lib/mechanics'
import { tagVocabulary } from '@/lib/tags'

const vocabulary = tagVocabulary(
  [{ tags: { dot: [{ ex: 1 }], summon: [{ ultimate: 1 }], 'heal-denial': [{ skill2: 1 }] } }],
  () => 'word',
)

describe('mechanic links', () => {
  const read = (query: Record<string, unknown>): MechanicPick | null =>
    fromMechanicQuery(query, vocabulary)

  it('round-trips an energy pick and still reads a tag link', () => {
    const query = toMechanicQuery({ energyAbove: 500 })
    expect(query).toEqual({ energy: '500' })
    expect(read(query)).toEqual({ energyAbove: 500 })
    expect(read({ energy: '0' })).toEqual({ energyAbove: 0 })
    expect(read(toMechanicQuery({ tag: 'dot', mods: [] }))).toEqual({ tag: 'dot', mods: [] })
  })
})
