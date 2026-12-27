/* What the Mechanics guide lists under the heroes: every unit and item of the
 * Skills pages that has a tag, on a shelf of its kind. */

import { isDuelKind, skillGroupOf, type SkillGroup, type SkillKind } from '@/lib/skillKinds'
import { pickPlaces } from '@/lib/tags'
import type { AppLocale } from '@/lib/types/i18n'
import type { ItemTags, TagPick } from '@/lib/types/skill'
import { itemTextParts } from './itemText'
import { offeredSkillKinds, skillItems, type SkillItem } from './skillItems'
import { duelSkillItems } from './skillItemsDuel'

export interface MechanicItem extends SkillItem {
  tags: ItemTags
  shelf: SkillGroup
}

// Honor Duel's come straight from its catalog, since the guide's page is baked
// with them counted and skillItems has them only once they have loaded.
const itemsOf = (kind: SkillKind): readonly SkillItem[] =>
  isDuelKind(kind) ? duelSkillItems(kind) : skillItems(kind)

export const mechanicItems = (): MechanicItem[] =>
  offeredSkillKinds().flatMap(({ key }) =>
    itemsOf(key).flatMap((item) =>
      item.tags ? [{ ...item, tags: item.tags, shelf: skillGroupOf(key) }] : [],
    ),
  )

/** Where an item has a pick, as its text heads it: the skill's name, and the
 * level where there are several. Empty until the text has loaded, and for a
 * single text with one level. */
export function placeLabels(item: MechanicItem, pick: TagPick, lang: AppLocale): string {
  const parts = itemTextParts(item.text(lang))
  return pickPlaces(item.tags, pick)
    .map(({ pin, level }) => {
      const part = parts[pin === 'level' ? 0 : Number(pin.slice('skill'.length)) - 1]
      return [part?.heading, part && part.levels.length > 1 && `LV ${level}`]
        .filter(Boolean)
        .join(' ')
    })
    .filter(Boolean)
    .join(', ')
}
