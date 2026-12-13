/* The parts of the Honor Duel interactions page. A part's text is a folder of
 * files in src/content/hd/, one file for each site language. */

import type { SlotKey } from '../types/skill'

// The heroes with a part (content/hd/hero/<slug>/) and the skills each part is
// about. A skill page links to the part under each skill listed here.
export const DUEL_HERO_PARTS: Readonly<Record<string, readonly SlotKey[]>> = {
  cyran: ['ex'],
  evie: ['ultimate'],
  galahad: ['awakening'],
  gunnar: ['ultimate'],
  indris: ['skill2'],
  kordan: ['ultimate'],
  'lily-may': ['ex'],
  nara: ['skill2'],
  nerion: ['ex'],
  peggy: ['ultimate'],
  perseus: ['ultimate'],
  shadewing: ['skill3', 'awakening'],
  silvina: ['skill2'],
  zorya: ['ultimate'],
}

export const hasDuelPart = (slug: string, slot: SlotKey): boolean =>
  DUEL_HERO_PARTS[slug]?.includes(slot) ?? false

// The items with a part (content/hd/item/<name>/): the item a part is filed
// under, and the other items the part is about. The page lists a part with the
// equipment or the artifacts by the item it is filed under, and the details of
// every item it is about link to it.
export const DUEL_ITEM_PARTS: Readonly<Record<string, readonly string[]>> = {
  'astra-shine': [],
  'bone-scroll': [],
  'breeze-rider': [],
  'celestial-call': ['abyssal-whispers'],
  concealer: ['gaze'],
  'crimson-abyss': [],
  'elixir-gauntlets': [],
  'exquisite-leather': [],
  'fragrant-bag': ['inspiring-horn', 'relic-shard'],
  'heart-of-flower': [],
  'hymn-of-sacrifice': [],
  'lethal-elixir': [],
  'mask-of-fury': [],
  'mindful-bow': [],
  'misery-lamp': [],
  'peers-call': [],
  'pure-nectar': [],
  'reclusive-sage': [],
  'sacred-wings': [],
  'verdant-shoot': [],
  'viridian-reach': ['companionship'],
}

export const duelItemPart = (name: string): string | undefined =>
  Object.hasOwn(DUEL_ITEM_PARTS, name)
    ? name
    : Object.keys(DUEL_ITEM_PARTS).find((part) => DUEL_ITEM_PARTS[part]?.includes(name))
