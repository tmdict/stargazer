/* The units and items the Skills pages list beside the heroes: each with its
 * picture, its names, its text and the heading it goes under. Honor Duel's come
 * from the mode's own catalog, which loads with the first page that lists them
 * (loadSkillItems). */

import { shallowRef } from 'vue'

import { loadArtifacts, loadPhantimals } from '@/lib/dataLoader'
import { HONOR_DUEL_IN_PACK } from '@/lib/hd/pack'
import { isDuelKind, SKILL_KINDS, type SkillKind } from '@/lib/skillKinds'
import type { EquipmentTier } from '@/lib/types/honorDuel'
import type { AppLocale, SkillLocale } from '@/lib/types/i18n'
import type { InspectTarget } from '@/lib/types/inspect'
import type { ItemTags } from '@/lib/types/skill'
import { formatArtifactStats } from './artifactStats'
import { loadArtifactImages, loadCharacterImages } from './imageLoader'
import type { ItemText } from './itemText'
import { loadArtifactLocales } from './localeLoader'
import { formatDisplayName, phantimalDisplayName } from './nameFormatting'
import { gameLabel } from './skillLabels'
import { getSkillLanguage, loadSkillLocale } from './skillLocale'

/** What a page's items are grouped by: the number of a season, 0 for what the
 * game keeps in every season, an equipment tier, or the creatures. */
export type SkillItemGroup = number | EquipmentTier | 'creatures'

export interface SkillItem {
  kind: SkillKind
  // Its data file's name, which is also its anchor on its page.
  slug: string
  // Absent on a page that is one list.
  group?: SkillItemGroup
  image?: string
  // The tier's backdrop, for a picture that is a cut-out.
  backdrop?: string
  // Whether the picture is a cut-out of its own shape, to be shown whole.
  cutout?: boolean
  tags?: ItemTags
  // For a unit alone.
  faction?: string
  class?: string
  // Its part of the Honor Duel interactions page.
  part?: string
  // Its name in the site's language, which stands in for one its text lacks.
  name: (lang: AppLocale) => string
  // Undefined until the language has loaded, and where the pack holds none.
  text: (lang: SkillLocale) => ItemText | undefined
  // The facts beside its name, in the site's language.
  facts: (lang: AppLocale) => string[]
  // What its popup opens on.
  popup: InspectTarget
}

/** Its name in the language its text is read in, or in the site's while the pack
 * holds no text for it. */
export const itemName = (item: SkillItem, lang: SkillLocale, siteLang: AppLocale): string =>
  item.text(lang)?.name || item.name(siteLang)

const phantimalItems = (): SkillItem[] =>
  loadPhantimals().map((phantimal) => {
    const { name: slug, season, faction, class: role, tags } = phantimal
    return {
      kind: 'phantimals',
      slug,
      group: season,
      image: loadCharacterImages()[slug],
      tags,
      faction,
      class: role,
      name: (lang) => phantimalDisplayName(lang, slug),
      text: (lang) => getSkillLanguage(lang)?.phantimals[slug],
      facts: (lang) => [gameLabel(faction, lang), gameLabel(role, lang)],
      popup: { kind: 'phantimal', phantimal },
    }
  })

const artifactItems = (): SkillItem[] =>
  [...loadArtifacts()]
    .sort((a, b) => b.season - a.season || a.id - b.id)
    .map((artifact) => {
      const { name: slug, season, stats, tags } = artifact
      return {
        kind: 'artifacts',
        slug,
        group: season,
        image: loadArtifactImages()[slug],
        tags,
        name: (lang) => loadArtifactLocales()[slug]?.[lang] || formatDisplayName(slug),
        text: (lang) => getSkillLanguage(lang)?.artifacts[slug],
        facts: (lang) =>
          formatArtifactStats(stats, lang).map(({ label, value }) => `${label} ${value}`),
        popup: { kind: 'artifact', artifact },
      }
    })

const duelItems = shallowRef<typeof import('./skillItemsDuel') | null>(null)

/** The items of a page in the order it lists them; empty for an Honor Duel page
 * until loadSkillItems has run. */
export function skillItems(kind: SkillKind): readonly SkillItem[] {
  if (kind === 'phantimals') return phantimalItems()
  if (kind === 'artifacts') return artifactItems()
  return duelItems.value?.duelSkillItems(kind) ?? []
}

/** Fetches what a page of `kind` shows in `lang`, so that its items and their
 * text can be read without waiting. */
export async function loadSkillItems(kind: SkillKind, lang: SkillLocale): Promise<void> {
  const loadDuel = async (): Promise<void> => {
    const loaded = await import('./skillItemsDuel')
    await loaded.loadHonorDuelText(lang)
    duelItems.value = loaded
  }
  await Promise.all([loadSkillLocale(lang), isDuelKind(kind) && loadDuel()])
}

/** Whether every item can be read in a language, Honor Duel's included where
 * this copy of the site has them. */
export const hasItemText = (lang: SkillLocale): boolean =>
  getSkillLanguage(lang) !== null &&
  (!HONOR_DUEL_IN_PACK || !!duelItems.value?.getHonorDuelText(lang))

/** The pages this copy of the site has: phantimals go with their season, and
 * Honor Duel's need its text in the data pack. */
export const offeredSkillKinds = (): typeof SKILL_KINDS =>
  SKILL_KINDS.filter(({ key, duel }) =>
    duel ? HONOR_DUEL_IN_PACK : key !== 'phantimals' || loadPhantimals().length > 0,
  )
