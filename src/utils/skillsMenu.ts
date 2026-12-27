/* The Skills pages as the top bar's Skills menu lists them, section by section.
 * The panel's tabs and the search read the same list. */

import { skillKindPage, skillKindPath, type SkillGroup, type SkillKind } from '@/lib/skillKinds'
import type { AppLocale, SkillLocale } from '@/lib/types/i18n'
import { offeredSkillKinds } from './skillItems'
import { appLabel, gameLabel } from './skillLabels'

export interface SkillsMenuEntry {
  key: SkillKind | 'heroes'
  // Its name under the section's, and by itself.
  label: string
  title: string
  to: string
}

export interface SkillsMenuSection {
  key: 'general' | 'honor-duel'
  label: string
  entries: SkillsMenuEntry[]
}

const keyLabel = (key: string, lang: AppLocale): string => {
  const [space, name] = key.split('.') as [string, string]
  return space === 'game' ? gameLabel(name, lang) : appLabel(name, lang)
}

/** A kind's name as its tab says it. */
export const skillKindLabel = (kind: SkillKind, lang: AppLocale): string =>
  keyLabel(skillKindPage(kind).label, lang)

/** A kind's name where nothing around it says the mode. */
export const skillKindTitle = (kind: SkillKind, lang: AppLocale): string => {
  const { title, label } = skillKindPage(kind)
  return keyLabel(title ?? label, lang)
}

export const skillGroupLabel = (group: SkillGroup, lang: AppLocale): string =>
  group === 'honor-duel' ? appLabel(group, lang) : skillKindLabel(group, lang)

/** The sections in the site's language, with links to the pages whose text is
 * in `textLang`. The hero list has one address, which opens in the language the
 * visitor reads skills in. */
export function skillsMenu(lang: AppLocale, textLang: SkillLocale): SkillsMenuSection[] {
  const entries = (duel: boolean): SkillsMenuEntry[] =>
    offeredSkillKinds()
      .filter((kind) => !!kind.duel === duel)
      .map(({ key }) => ({
        key,
        label: skillKindLabel(key, lang),
        title: skillKindTitle(key, lang),
        to: skillKindPath(textLang, key),
      }))
  const heroes = appLabel('heroes', lang)
  const sections: SkillsMenuSection[] = [
    {
      key: 'general',
      label: appLabel('general', lang),
      entries: [{ key: 'heroes', label: heroes, title: heroes, to: '/skills' }, ...entries(false)],
    },
    { key: 'honor-duel', label: appLabel('honor-duel', lang), entries: entries(true) },
  ]
  return sections.filter((section) => section.entries.length > 0)
}
