/* Mechanic tags: which heroes and items a pick matches, which skill levels it
 * tints, which chips a hero shows, and the tag link format. Pure and free of
 * the data loader, so every surface shares one copy of each rule. */

import { MECHANIC_TAGS } from '@/lib/mechanicTags'
import {
  ITEM_PINS,
  SLOT_ORDER,
  type ItemPin,
  type ItemTags,
  type TagPick,
  type TagPin,
} from '@/lib/types/skill'

/** Every place a tag can come from, in the order a hero's page shows them. */
export const TAG_PINS: readonly TagPin[] = [...SLOT_ORDER, 'charm']

/** A place in the text of a hero or of an item. */
export type Pin = TagPin | ItemPin

const PINS: readonly Pin[] = [...new Set<Pin>([...TAG_PINS, ...ITEM_PINS])]

const hasAll = (have: readonly string[] | undefined, mods: readonly string[]): boolean =>
  mods.every((mod) => have?.includes(mod))

type Attachment = { readonly [K in Pin]?: number } & { readonly mods?: readonly string[] }

/** The tags of a hero or of an item, each with places of its own. */
export type Tags = Readonly<Record<string, readonly Attachment[]>>

/** The attachments of the pick's tag that carry every modifier in the pick. */
function matchingEntries(tags: Tags, pick: TagPick): readonly Attachment[] {
  return (tags[pick.tag] ?? []).filter((entry) => hasAll(entry.mods, pick.mods))
}

export function matchesPick(tags: Tags, pick: TagPick): boolean {
  return Object.hasOwn(tags, pick.tag) && matchingEntries(tags, pick).length > 0
}

/** Where an item's text carries the pick, each place at its first level. */
export function pickPlaces(tags: ItemTags, pick: TagPick): { pin: ItemPin; level: number }[] {
  const entries = matchingEntries(tags, pick)
  return ITEM_PINS.flatMap((pin) => {
    const levels = entries.flatMap((entry) => entry[pin] ?? [])
    return levels.length > 0 ? [{ pin, level: Math.min(...levels) }] : []
  })
}

/** Which of the places carry the pick, by default a hero's skills, the charm last. */
export const pickPins = <P extends Pin = TagPin>(
  tags: Tags,
  pick: TagPick,
  pins: readonly P[] = TAG_PINS as readonly Pin[] as readonly P[],
): P[] =>
  pins.filter((pin) => matchingEntries(tags, pick).some((entry) => entry[pin] !== undefined))

/** Levels of a slot, or tiers of the charm, that any of the picks tints. */
export function pinnedLevels(tags: Tags, picks: readonly TagPick[], pin: Pin): number[] {
  const levels = new Set<number>()
  for (const pick of picks) {
    for (const entry of matchingEntries(tags, pick)) {
      const level = entry[pin]
      if (level !== undefined) levels.add(level)
    }
  }
  return [...levels].sort((a, b) => a - b)
}

/** The picks a hero has skill text for. A pick the hero does not satisfy
 * would filter its skills down to nothing. */
export function usablePicks(tags: Tags, picks: readonly TagPick[]): TagPick[] {
  return picks.filter((pick) =>
    matchingEntries(tags, pick).some((entry) => PINS.some((pin) => entry[pin] !== undefined)),
  )
}

/** Whether the picks leave a place in the text, which they do with none on. */
export const leavesPin = (tags: Tags, picks: readonly TagPick[], pin: Pin): boolean =>
  picks.length === 0 || pinnedLevels(tags, picks, pin).length > 0

/** What a modifier's key names. The key alone tells, so files and links hold no
 * kind, and no two kinds may share a key. */
export type ModifierKind = 'word' | 'tag' | 'hero'

type KindOf = (mod: string) => ModifierKind

const KIND_ORDER: readonly ModifierKind[] = ['word', 'tag', 'hero']

interface TagModifiers {
  /** Modifiers in use under the tag: the words that describe the effect in
   * `MODIFIER_ORDER`, then the tags and the heroes it works with, each in key
   * order. */
  readonly mods: readonly string[]
  /** The modifiers of `mods` that mark a synergy with a hero, which the chips
   * leave out. A tag that names heroes (`namesHeroes`) has none. */
  readonly synergies: readonly string[]
  /** The modifier the tag's name includes. Such a tag has no second layer to
   * choose from and reads as one entry, "Ult (Opening)". */
  readonly solo: string | null
}

/** The order a tag lists the modifiers that describe its effect: when it
 * happens, who it is for, then how far it reaches, narrowest first. A modifier
 * missing here follows these, in key order. */
const MODIFIER_ORDER: readonly string[] = ['opening', 'self', 'ally', 'single', 'aoe', 'global']

const modifierRank = (mod: string): number => {
  const at = MODIFIER_ORDER.indexOf(mod)
  return at === -1 ? MODIFIER_ORDER.length : at
}

/** Modifiers in the order menus and labels list them. `kindOf` is passed in
 * because the hero list sits behind the data loader. */
export function orderModifiers(mods: Iterable<string>, kindOf: KindOf): string[] {
  const kindRank = (mod: string): number => KIND_ORDER.indexOf(kindOf(mod))
  return [...mods]
    .sort()
    .sort((a, b) => kindRank(a) - kindRank(b) || modifierRank(a) - modifierRank(b))
}

/** Every tag in use, in key order. */
export type TagVocabulary = ReadonlyMap<string, TagModifiers>

export function tagVocabulary(
  tagged: readonly { readonly tags: Tags }[],
  kindOf: KindOf,
): TagVocabulary {
  const seen = new Map<string, Set<string>>()
  for (const { tags } of tagged) {
    for (const [tag, entries] of Object.entries(tags)) {
      const mods = seen.get(tag) ?? new Set<string>()
      seen.set(tag, mods)
      for (const mod of entries.flatMap((entry) => entry.mods ?? [])) mods.add(mod)
    }
  }
  return new Map(
    [...seen.keys()].sort().map((tag) => {
      const mods = orderModifiers(seen.get(tag)!, kindOf)
      const info = MECHANIC_TAGS.get(tag)
      const synergies = info?.namesHeroes ? [] : mods.filter((mod) => kindOf(mod) === 'hero')
      return [tag, { mods, synergies, solo: info?.fixed ?? null }]
    }),
  )
}

/** The pick with a modifier switched on, minus the picked modifiers no hero
 * has on one effect with it. */
export function addModifier(
  pick: TagPick,
  mod: string,
  heroes: readonly { readonly tags: Tags }[],
): TagPick {
  const mods = [mod]
  for (const other of pick.mods) {
    const candidate = { tag: pick.tag, mods: [...mods, other] }
    if (heroes.some((hero) => matchesPick(hero.tags, candidate))) mods.push(other)
  }
  return { tag: pick.tag, mods: mods.sort() }
}

/** A tag as one menu entry or card: with its modifier when it is solo. */
export function tagPick(tag: string, vocabulary: TagVocabulary): TagPick {
  const solo = vocabulary.get(tag)?.solo
  return { tag, mods: solo ? [solo] : [] }
}

/** A chip: a tag with every modifier that by itself matches the same
 * attachments of a hero, which the chip as a pick matches too. */
export interface TagChip extends TagPick {
  /** The tag by itself matches them as well. */
  readonly whole: boolean
}

/** A hero's chips: under each tag, one for the tag and one per modifier it
 * carries, those that match the same attachments merged into one ("Temp Buff
 * (Opening, Single Target)"). A synergy has no chip. */
export function heroChips(tags: Tags, vocabulary: TagVocabulary): TagChip[] {
  const chips: TagChip[] = []
  for (const [tag, { mods, synergies }] of vocabulary) {
    const entries = tags[tag] ?? []
    if (entries.length === 0) continue
    // Keyed by the attachments matched; the tag alone matches them all.
    const every = entries.map((_, at) => at).join()
    const groups = new Map<string, string[]>([[every, []]])
    for (const mod of mods) {
      if (synergies.includes(mod)) continue
      const key = entries.flatMap((entry, at) => (entry.mods?.includes(mod) ? [at] : [])).join()
      if (key) groups.set(key, [...(groups.get(key) ?? []), mod])
    }
    for (const [key, group] of groups) chips.push({ tag, mods: group, whole: key === every })
  }
  return chips
}

/** A heading's tags, a skill's with `pin` or a whole item's: each tag once, with every
 * modifier its attachments there carry, synergies aside ("Debuff (Single Target,
 * Global)"). The modifiers may come from separate effects, so these are labels,
 * never picks. */
export function headingTags(tags: Tags, vocabulary: TagVocabulary, pin?: Pin): TagPick[] {
  const labels: TagPick[] = []
  for (const [tag, { mods, synergies }] of vocabulary) {
    const entries = (tags[tag] ?? []).filter((entry) => !pin || entry[pin] !== undefined)
    if (entries.length === 0) continue
    const carried = mods.filter(
      (mod) => !synergies.includes(mod) && entries.some((entry) => entry.mods?.includes(mod)),
    )
    labels.push({ tag, mods: carried })
  }
  return labels
}

/** A skill's tags effect by effect: a tag once for each set of modifiers its
 * attachments in that slot carry, synergies aside. */
export function effectTags(tags: Tags, vocabulary: TagVocabulary, pin: Pin): TagPick[] {
  return [...vocabulary].flatMap(([tag, { mods, synergies }]) => {
    const effects = new Map<string, TagPick>()
    for (const entry of tags[tag] ?? []) {
      if (entry[pin] === undefined) continue
      const carried = mods.filter((mod) => !synergies.includes(mod) && entry.mods?.includes(mod))
      effects.set(carried.join(), { tag, mods: carried })
    }
    return [...effects.values()]
  })
}

/** A filter's pick as a hero's chips read it: without its synergies, which
 * have no chip. */
export function chipPick(pick: TagPick, vocabulary: TagVocabulary): TagPick {
  const synergies = vocabulary.get(pick.tag)?.synergies ?? []
  return { tag: pick.tag, mods: pick.mods.filter((mod) => !synergies.includes(mod)) }
}

/** Whether a pick lights a chip: it names a modifier of the chip, or is the
 * tag by itself when the chip stands for that. */
const lights = (pick: TagPick, chip: TagChip): boolean =>
  pick.tag === chip.tag &&
  (pick.mods.length === 0 ? chip.whole : pick.mods.some((mod) => chip.mods.includes(mod)))

/** The chip that matches just what a pick does, if there is one: a modifier outside
 * the chip would leave less than the chip does. */
export const namedChip = (pick: TagPick, chips: readonly TagChip[]): TagChip | undefined =>
  chips.find((chip) => lights(pick, chip) && hasAll(chip.mods, pick.mods))

export function chipActive(picks: readonly TagPick[], chip: TagChip): boolean {
  return picks.some((pick) => lights(pick, chip))
}

/** The picks after a chip is clicked. A chip switched on is its own pick, so
 * chips combine as "any of". Switching one off takes its modifiers out of
 * every pick that lights it, which keeps a pick that arrived with several
 * modifiers whole until then. */
export function toggleChip(picks: readonly TagPick[], chip: TagChip): TagPick[] {
  if (!chipActive(picks, chip)) return [...picks, chip]
  return picks.flatMap((pick) => {
    if (!lights(pick, chip)) return [pick]
    const mods = pick.mods.filter((mod) => !chip.mods.includes(mod))
    return mods.length > 0 ? [{ tag: pick.tag, mods }] : []
  })
}

/** Query of a tag link: `?tag=debuff&mods=eryndor,global`. */
export function toTagQuery(pick: TagPick): { tag: string; mods?: string } {
  return pick.mods.length > 0
    ? { tag: pick.tag, mods: [...pick.mods].sort().join(',') }
    : { tag: pick.tag }
}

/** The pick a tag link names, or null. An unknown tag, a modifier not in use
 * under it, or a repeated parameter is no filter at all: a narrower or wider
 * one would not be what the link's author saw. */
export function fromTagQuery(
  query: { tag?: unknown; mods?: unknown },
  vocabulary: TagVocabulary,
): TagPick | null {
  const { tag, mods } = query
  if (typeof tag !== 'string') return null
  const info = vocabulary.get(tag)
  if (!info) return null
  if (mods === undefined || mods === '') return tagPick(tag, vocabulary)
  if (typeof mods !== 'string') return null
  const list = [...new Set(mods.split(','))].sort()
  return list.every((mod) => info.mods.includes(mod)) ? { tag, mods: list } : null
}
