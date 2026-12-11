/* The heroes with a part on the Honor Duel interactions page and the skills
 * each part is about. A part's text is the hero's files in
 * src/content/hd/hero/<slug>/, one for each site language, and a skill page
 * links to the part under each skill listed here. */

import type { SlotKey } from '../types/skill'

export const DUEL_HERO_PARTS: Readonly<Record<string, readonly SlotKey[]>> = {
  cyran: ['ex'],
  evie: ['ultimate'],
  galahad: ['awakening'],
  gunnar: ['ultimate'],
  kordan: ['ultimate'],
  nara: ['skill2'],
  perseus: ['ultimate'],
  shadewing: ['awakening'],
  silven: ['ex'],
  silvina: ['skill2'],
}

export const hasDuelPart = (slug: string, slot: SlotKey): boolean =>
  DUEL_HERO_PARTS[slug]?.includes(slot) ?? false
