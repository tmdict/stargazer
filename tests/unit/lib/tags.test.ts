import { describe, expect, it } from 'vitest'

import { loadCharacters } from '@/lib/dataLoader'
import { MECHANIC_TAGS } from '@/lib/mechanicTags'
import {
  addModifier,
  chipActive,
  effectTags,
  fromTagQuery,
  headingTags,
  heroChips,
  matchesPick,
  pickPlaces,
  pinnedLevels,
  tagVocabulary,
  toggleChip,
  toTagQuery,
  usablePicks,
  type Tags,
} from '@/lib/tags'
import {
  SLOT_ORDER,
  type CharacterTags,
  type ItemPin,
  type ItemTags,
  type TagPick,
} from '@/lib/types/skill'
import { itemTextParts } from '@/utils/itemText'
import { loadAppLocales } from '@/utils/localeLoader'
import { mechanicItems } from '@/utils/mechanicItems'
import { mechanicMeaning } from '@/utils/mechanicMeaning'
import { loadSkillItems } from '@/utils/skillItems'
import { modifierKind } from '@/utils/tagData'

const pick = (tag: string, ...mods: string[]): TagPick => ({ tag, mods })

// One attachment carrying both modifiers, against the same two modifiers on
// two different skills.
const together: CharacterTags = { debuff: [{ ultimate: 1, mods: ['eryndor', 'global'] }] }
const apart: CharacterTags = {
  debuff: [
    { ultimate: 1, mods: ['global'] },
    { skill2: 1, mods: ['eryndor'] },
  ],
}

describe('matching', () => {
  it('needs every modifier of a pick on one attachment', () => {
    expect(matchesPick(together, pick('debuff', 'global', 'eryndor'))).toBe(true)
    expect(matchesPick(apart, pick('debuff', 'global', 'eryndor'))).toBe(false)
    expect(matchesPick(apart, pick('debuff', 'global'))).toBe(true)
  })
})

describe('an item', () => {
  it('has a pick at the first level of each skill that carries it with all its modifiers', () => {
    const tags: ItemTags = {
      heal: [
        { skill4: 3, mods: ['ally'] },
        { skill4: 1, mods: ['ally', 'atk-based'] },
        { skill2: 2, mods: ['ally'] },
        { skill1: 1, mods: ['self'] },
      ],
    }
    expect(pickPlaces(tags, pick('heal', 'ally'))).toEqual([
      { pin: 'skill2', level: 2 },
      { pin: 'skill4', level: 1 },
    ])
  })
})

describe('skill text', () => {
  const tags: CharacterTags = {
    'temp-buff': [{ skill3: 1 }, { skill3: 4, mods: ['opening'] }],
    dot: [{ skill3: 2 }],
  }

  it('tints the levels of the attachments that satisfy any of the picks', () => {
    expect(pinnedLevels(tags, [pick('temp-buff')], 'skill3')).toEqual([1, 4])
    expect(pinnedLevels(tags, [pick('temp-buff', 'opening')], 'skill3')).toEqual([4])
    expect(pinnedLevels(tags, [pick('temp-buff', 'opening'), pick('dot')], 'skill3')).toEqual([
      2, 4,
    ])
  })

  it('opens a hero on the picks it has text for', () => {
    const picks = [pick('temp-buff', 'opening'), pick('temp-buff', 'global'), pick('summon')]
    expect(usablePicks(tags, picks)).toEqual([pick('temp-buff', 'opening')])
  })
})

describe('chips', () => {
  const chip = (tag: string, whole: boolean, ...mods: string[]) => ({ tag, mods, whole })
  const chipsOf = (tags: CharacterTags) =>
    heroChips(
      tags,
      tagVocabulary([{ tags }], () => 'word'),
    )

  // The first effect is the hero's only opening and only single-target one.
  const effect = { skill3: 1, mods: ['opening', 'single'] }
  const tags: CharacterTags = { 'temp-buff': [effect, { ex: 1 }] }
  const merged = chip('temp-buff', false, 'opening', 'single')

  it('shares one chip between the picks that match the same attachments', () => {
    expect(chipsOf(tags)).toEqual([chip('temp-buff', true), merged])
    expect(chipsOf({ 'temp-buff': [effect] })).toEqual([
      chip('temp-buff', true, 'opening', 'single'),
    ])
  })

  it('lights a shared chip from any pick it stands for, and clears those picks with it', () => {
    const [whole] = chipsOf({ 'temp-buff': [effect] })
    for (const picks of [[pick('temp-buff')], [pick('temp-buff', 'single')]]) {
      expect(chipActive(picks, whole!)).toBe(true)
      expect(toggleChip(picks, whole!)).toEqual([])
    }
    expect(chipActive([pick('temp-buff')], merged)).toBe(false)
    expect(toggleChip([pick('temp-buff', 'opening', 'global')], merged)).toEqual([
      pick('temp-buff', 'global'),
    ])
  })
})

describe('modifiers', () => {
  const heroes = [
    {
      tags: {
        debuff: [
          { skill2: 1, mods: ['eryndor', 'global'] },
          { skill2: 1, mods: ['eryndor', 'single'] },
        ],
      },
    },
  ]

  it('keeps the picked modifiers a new one shares an effect with and drops the rest', () => {
    expect(addModifier(pick('debuff', 'global'), 'eryndor', heroes)).toEqual(
      pick('debuff', 'eryndor', 'global'),
    )
    expect(addModifier(pick('debuff', 'eryndor', 'global'), 'single', heroes)).toEqual(
      pick('debuff', 'eryndor', 'single'),
    )
  })
})

describe('skill headings', () => {
  it('names each tag once, with the modifiers of every effect in the slot but no synergy', () => {
    const tags: CharacterTags = {
      debuff: [
        { skill2: 1, mods: ['eryndor', 'global'] },
        { skill2: 2, mods: ['eryndor', 'single'] },
        { ex: 1, mods: ['aoe'] },
      ],
      dot: [{ skill2: 1 }],
    }
    const vocabulary = tagVocabulary([{ tags }], (mod) => (mod === 'eryndor' ? 'hero' : 'word'))
    expect(headingTags(tags, vocabulary, 'skill2')).toEqual([
      pick('debuff', 'single', 'global'),
      pick('dot'),
    ])
  })

  it('keeps two effects of one tag apart where effects are listed', () => {
    const tags: CharacterTags = {
      heal: [
        { ex: 1, mods: ['self'] },
        { ex: 2, mods: ['ally'] },
        { ex: 4, mods: ['self'] },
      ],
    }
    const vocabulary = tagVocabulary([{ tags }], () => 'word')
    expect(effectTags(tags, vocabulary, 'ex')).toEqual([pick('heal', 'self'), pick('heal', 'ally')])
  })

  it('names the heroes of a tag that is about them', () => {
    const tags: CharacterTags = { 'hero-synergy': [{ awakening: 1, mods: ['isabella'] }] }
    const vocabulary = tagVocabulary([{ tags }], () => 'hero')
    expect(headingTags(tags, vocabulary, 'awakening')).toEqual([pick('hero-synergy', 'isabella')])
    expect(heroChips(tags, vocabulary)).toEqual([
      { tag: 'hero-synergy', mods: ['isabella'], whole: true },
    ])
  })
})

describe('tag links', () => {
  const vocabulary = tagVocabulary(
    [{ tags: { ...apart, ult: [{ ultimate: 1, mods: ['opening'] }], dot: [{ ex: 1 }] } }],
    () => 'word',
  )

  it('round-trips a pick, modifiers sorted', () => {
    const query = toTagQuery(pick('debuff', 'global', 'eryndor'))
    expect(query).toEqual({ tag: 'debuff', mods: 'eryndor,global' })
    expect(fromTagQuery(query, vocabulary)).toEqual(pick('debuff', 'eryndor', 'global'))
    expect(toTagQuery(pick('dot'))).toEqual({ tag: 'dot' })
  })

  it('reads a solo tag with or without its modifier as the same pick', () => {
    const opening = pick('ult', 'opening')
    expect(fromTagQuery({ tag: 'ult' }, vocabulary)).toEqual(opening)
    expect(fromTagQuery({ tag: 'ult', mods: 'opening' }, vocabulary)).toEqual(opening)
  })

  it('reads anything it does not know as no filter', () => {
    expect(fromTagQuery({ tag: 'stun' }, vocabulary)).toBeNull()
    expect(fromTagQuery({ tag: 'debuff', mods: 'global,opening' }, vocabulary)).toBeNull()
    expect(fromTagQuery({ tag: ['debuff', 'dot'] }, vocabulary)).toBeNull()
    expect(fromTagQuery({ tag: 'debuff', mods: ['global', 'eryndor'] }, vocabulary)).toBeNull()
  })
})

// A typo in a data file would otherwise ship as a new tag or modifier, or pin
// a slot that does not exist. A tag without an attachment would match no pick.
describe('tag data', () => {
  const heroes = loadCharacters()
  const items = mechanicItems()
  const labels = loadAppLocales()
  const pinsOf = (entry: object): string[] => Object.keys(entry).filter((key) => key !== 'mods')

  it('uses only tags and modifiers of the list', () => {
    const check = (file: string, tag: string, mods: readonly string[] = []) => {
      const info = MECHANIC_TAGS.get(tag)
      expect(info, `${file}: "${tag}" is no tag`).toBeDefined()
      expect(info!.reserved, `${file}: "${tag}" is still marked reserved`).toBeUndefined()
      const allowed = info!.mods ?? []
      expect(
        mods.filter((mod) => !allowed.includes(mod)),
        `${file}: modifiers of "${tag}"`,
      ).toEqual([])
      expect(mods, `${file}: "${tag}"`).toEqual(info!.fixed ? [info!.fixed] : mods)
    }
    for (const { name, tags } of heroes) {
      for (const [tag, entries] of Object.entries(tags)) {
        for (const entry of entries) check(name, tag, entry.mods)
      }
    }
    for (const { slug, tags } of items) {
      for (const [tag, entries] of Object.entries(tags)) {
        for (const entry of entries) check(slug, tag, entry.mods)
      }
    }
  })

  it('gives Debuff to every skill that has a stat debuff', () => {
    const tagged: { name: string; tags: Tags }[] = [
      ...heroes,
      ...items.map(({ slug, tags }) => ({ name: slug, tags })),
    ]
    for (const { name, tags } of tagged) {
      const debuffed = (tags['debuff'] ?? []).flatMap((entry) => pinsOf(entry))
      for (const [tag, entries] of Object.entries(tags)) {
        if (MECHANIC_TAGS.get(tag)?.group !== 'debuffs') continue
        expect(
          entries.flatMap((entry) => pinsOf(entry)).filter((pin) => !debuffed.includes(pin)),
          `${name}: "${tag}" without Debuff`,
        ).toEqual([])
      }
    }
  })

  // The key alone tells what a modifier names.
  it('gives no tag the key of a hero', () => {
    expect(heroes.filter((hero) => MECHANIC_TAGS.has(hero.name))).toEqual([])
  })

  it('names every tag and modifier of the list and says what each tag means', () => {
    const words = [...MECHANIC_TAGS].flatMap(([tag, { mods = [] }]) => [
      tag,
      ...mods.filter((mod) => modifierKind(mod) !== 'hero'),
    ])
    expect(words.filter((key) => !(key in labels))).toEqual([])
    expect([...MECHANIC_TAGS.keys()].filter((tag) => !mechanicMeaning(tag, 'en'))).toEqual([])
  })

  it('pins one slot per attachment', () => {
    for (const { name, tags } of heroes) {
      for (const [tag, entries] of Object.entries(tags)) {
        expect(entries.length, `${name}: tag "${tag}" has no attachment`).toBeGreaterThan(0)
        for (const entry of entries) {
          const pins = pinsOf(entry)
          expect(pins, `${name} ${tag}`).toHaveLength(1)
          expect([...SLOT_ORDER, 'charm'], `${name} ${tag}: "${pins[0]}" is no slot`).toContain(
            pins[0],
          )
        }
      }
    }
  })

  // A place outside the text would show under a skill or a level that nobody
  // can read.
  it('pins one level of an item where its text has it', async () => {
    await loadSkillItems('hd-units', 'en')
    for (const { slug, tags, text } of items) {
      const written = text('en')
      const parts = itemTextParts(written)
      if (!written || parts.length === 0) continue
      const levels = new Map(
        parts.map(({ levels }, at) => ['skills' in written ? `skill${at + 1}` : 'level', levels]),
      )
      for (const [tag, entries] of Object.entries(tags)) {
        expect(entries.length, `${slug}: tag "${tag}" has no attachment`).toBeGreaterThan(0)
        for (const entry of entries) {
          const pins = pinsOf(entry) as ItemPin[]
          expect(pins, `${slug} ${tag}`).toHaveLength(1)
          const pin = pins[0]!
          expect(
            levels.get(pin)?.map(({ level }) => level),
            `${slug} ${tag}: ${pin}`,
          ).toContain(entry[pin])
        }
      }
    }
  })
})
