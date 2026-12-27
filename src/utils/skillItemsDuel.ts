/* Honor Duel's part of skillItems.ts, apart from it so that the mode's catalog
 * loads only for the pages that show it. */

import { loadCreatureFiles, loadCreatures } from '@/lib/dataLoader'
import { duelItemPart } from '@/lib/hd/interactions'
import type { SkillKind } from '@/lib/skillKinds'
import { EQUIPMENT_TIERS, type HonorDuelItem } from '@/lib/types/honorDuel'
import {
  duelArtifacts,
  duelEquipment,
  duelItemImage,
  duelItemName,
  getHonorDuelText,
} from './duelCatalog'
import { loadCharacterImages } from './imageLoader'
import { loadCreatureLocales } from './localeLoader'
import { formatDisplayName } from './nameFormatting'
import type { SkillItem } from './skillItems'
import { gameLabel } from './skillLabels'
import { tierBackdrop } from './tierBackdrop'

export { getHonorDuelText, loadHonorDuelText } from './duelCatalog'

const creatureItems = (): SkillItem[] => {
  const tags = new Map(loadCreatureFiles().map((file) => [file.name, file.tags]))
  return loadCreatures().map((creature) => {
    const { name: slug, faction } = creature
    return {
      kind: 'hd-units',
      slug,
      group: 'creatures',
      image: loadCharacterImages()[slug],
      tags: tags.get(slug),
      name: (lang) => loadCreatureLocales()[slug]?.[lang] || formatDisplayName(slug),
      text: (lang) => getHonorDuelText(lang)?.creatures[slug],
      facts: (lang) => [gameLabel(faction, lang)],
      popup: { kind: 'creature', creature },
    }
  })
}

const catalogItem = (entry: HonorDuelItem): Omit<SkillItem, 'kind' | 'group' | 'text'> => ({
  slug: entry.item.name,
  image: duelItemImage(entry),
  cutout: true,
  tags: entry.item.tags,
  part: duelItemPart(entry.item.name),
  name: (lang) => duelItemName(entry, lang),
  facts: () => [],
  popup: { kind: 'honorDuel', item: entry },
})

const artifactItems = (): SkillItem[] =>
  duelArtifacts.map((item) => ({
    ...catalogItem({ kind: 'artifact', item }),
    kind: 'hd-artifacts',
    text: (lang) => getHonorDuelText(lang)?.artifacts[item.name],
  }))

const equipmentItems = (): SkillItem[] =>
  EQUIPMENT_TIERS.flatMap((tier) => duelEquipment.filter((item) => item.tier === tier)).map(
    (item) => ({
      ...catalogItem({ kind: 'equipment', item }),
      kind: 'hd-equipment',
      group: item.tier,
      backdrop: tierBackdrop(item.tier),
      text: (lang) => getHonorDuelText(lang)?.equipment[item.name],
    }),
  )

/** The active items of one of the mode's pages. The text holds the switched-off
 * artifacts too, so a list always starts from here. */
export function duelSkillItems(kind: SkillKind): readonly SkillItem[] {
  if (kind === 'hd-units') return creatureItems()
  return kind === 'hd-artifacts' ? artifactItems() : equipmentItems()
}
