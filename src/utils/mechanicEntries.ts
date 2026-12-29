/* What the Mechanics guide lists, a hero or an item, read the same way: its name, its
 * facts and the skills its card goes by. */

import { ENERGY_KEY, totalEnergy } from '@/lib/mechanics'
import { TAG_PINS, type Pin } from '@/lib/tags'
import type { CharacterType } from '@/lib/types/character'
import type { AppLocale } from '@/lib/types/i18n'
import { ITEM_PINS } from '@/lib/types/skill'
import { duelItemKind } from './duelCatalog'
import { itemTextParts, partAt } from './itemText'
import type { MechanicItem } from './mechanicItems'
import { groupItems } from './skillKindWords'
import { appLabel, curatedHeroName, gameLabel, pinLabel } from './skillLabels'

export type MechanicEntry = CharacterType | MechanicItem

export const isItem = (entry: object): entry is MechanicItem => 'popup' in entry

export const entryKey = (entry: MechanicEntry): string =>
  isItem(entry) ? `${entry.kind}/${entry.slug}` : entry.name

export const entryName = (entry: MechanicEntry, lang: AppLocale): string =>
  isItem(entry) ? entry.name(lang) : curatedHeroName(entry.name, lang)

export function entryFacts(entry: MechanicEntry, lang: AppLocale): string[] {
  if (isItem(entry)) {
    if (entry.popup.kind === 'honorDuel') return [duelItemKind(entry.popup.item, lang)]
    const group = groupItems([entry], lang)[0]!.title
    return [...(group ? [group] : []), ...entry.facts(lang)]
  }
  return [
    gameLabel(entry.faction, lang),
    gameLabel(entry.class, lang),
    `${appLabel(ENERGY_KEY, lang)} ${totalEnergy(entry)}`,
  ]
}

/** Its skills with their names. An item with a single text has one without a name, and
 * an item's names come with its text. */
export function entrySkills(
  entry: MechanicEntry,
  lang: AppLocale,
): { pin: Pin; heading: string }[] {
  if (!isItem(entry)) return TAG_PINS.map((pin) => ({ pin, heading: pinLabel(pin, lang) }))
  const parts = itemTextParts(entry.text(lang))
  return ITEM_PINS.map((pin) => ({
    pin,
    heading: pin === 'level' ? '' : (partAt(parts, pin)?.heading ?? ''),
  }))
}
