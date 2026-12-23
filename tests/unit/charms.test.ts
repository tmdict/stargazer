// Charm files are written by hand, against the data pack's list of each hero's
// charms. Guards what the UI consumes without runtime checks.
import { describe, expect, it } from 'vitest'

import { loadCharacters, loadCharms } from '@/lib/dataLoader'
import { pinnedLevels } from '@/lib/tags'
import type { CharmFile } from '@/lib/types/skill'
import { loadAppLocales } from '@/utils/localeLoader'

const charmFiles = import.meta.glob<CharmFile>('@/data/seasonal/charm/*.json', {
  eager: true,
  import: 'default',
})

describe('charm data', () => {
  const charms = loadCharms()

  // Charm ids change with the season, so a file left from the last one names
  // a charm the pack no longer lists and its tags and rules reach no hero.
  it('names each file by its id, a charm the pack lists, with tags or rules', () => {
    const listed = new Set(charms.map((charm) => charm.id))
    for (const [path, file] of Object.entries(charmFiles)) {
      expect(path.endsWith(`/${file.id}.json`), `${path} holds ${file.id}`).toBe(true)
      expect(listed.has(file.id), `${file.id} is not a charm of the pack's hero list`).toBe(true)
      expect(file.tags ?? file.rules, `${file.id} has neither tags nor rules`).toBeDefined()
    }
  })
})

describe('charm tags', () => {
  const tagged = loadCharms().filter((charm) => charm.tags)

  it.runIf(tagged.length > 0)('have labelled tags and real tiers', () => {
    const labels = loadAppLocales()
    for (const { id, tags } of tagged) {
      for (const [tag, { tiers }] of Object.entries(tags!)) {
        expect(labels[tag], `${tag} has no app locale label`).toBeDefined()
        for (const tier of tiers) expect([1, 2, 3, 4], `${id} ${tag}`).toContain(tier)
      }
    }
  })

  it.runIf(tagged.length > 0)(
    'joins every sharing hero, pinned to the charm tiers with the modifiers',
    () => {
      const characters = new Map(loadCharacters().map((c) => [c.name, c]))
      for (const { heroes, tags } of tagged) {
        for (const hero of heroes) {
          const character = characters.get(hero)!
          for (const [tag, { tiers, mods = [] }] of Object.entries(tags!)) {
            const pinned = pinnedLevels(character.tags, [{ tag, mods }], 'charm')
            expect(pinned, `${hero} ${tag}`).toEqual([...tiers].sort((a, b) => a - b))
          }
        }
      }
    },
  )
})
