/* The Skills pages beside the heroes': one for each kind of unit or item whose
 * skills the game describes. The panel's tabs, the top bar's Skills menu, the
 * router, the pages to pre-render and the page meta read this one list, in this
 * order. Relative import: vite.config.ts loads this file without the `@` alias. */

import type { SkillLocale } from './types/i18n.ts'

export type SkillKind = 'phantimals' | 'artifacts' | 'hd-units' | 'hd-artifacts' | 'hd-equipment'

interface SkillKindPage {
  key: SkillKind
  // Its address under /<language>/skills/.
  path: string
  // The text key of its name, and of its full name where that one stands under
  // the mode's.
  label: string
  title?: string
  // Honor Duel's own, whose text a data pack may lack.
  duel?: boolean
}

export const SKILL_KINDS: readonly SkillKindPage[] = [
  { key: 'phantimals', path: 'phantimals', label: 'game.phantimal' },
  { key: 'artifacts', path: 'artifacts', label: 'game.artifact' },
  {
    key: 'hd-units',
    path: 'hd/units',
    label: 'app.units',
    title: 'app.skills-hd-units',
    duel: true,
  },
  {
    key: 'hd-artifacts',
    path: 'hd/artifacts',
    label: 'game.duel-artifact',
    title: 'app.skills-hd-artifacts',
    duel: true,
  },
  {
    key: 'hd-equipment',
    path: 'hd/equipment',
    label: 'game.equipment',
    title: 'app.skills-hd-equipment',
    duel: true,
  },
]

export const skillKindPage = (kind: SkillKind): SkillKindPage =>
  SKILL_KINDS.find(({ key }) => key === kind)!

type DuelKind = Extract<SkillKind, `hd-${string}`>
export const isDuelKind = (kind: SkillKind): kind is DuelKind => skillKindPage(kind).duel === true

/** The kinds as the search and the Mechanics guide group them, Honor Duel's as
 * one. */
export type SkillGroup = Exclude<SkillKind, DuelKind> | 'honor-duel'
export const skillGroupOf = (kind: SkillKind): SkillGroup =>
  isDuelKind(kind) ? 'honor-duel' : kind
export const SKILL_GROUPS: readonly SkillGroup[] = [
  ...new Set(SKILL_KINDS.map(({ key }) => skillGroupOf(key))),
]

export const skillKindPath = (locale: SkillLocale, kind: SkillKind): string =>
  `/${locale}/skills/${skillKindPage(kind).path}`

/** An item's place on the page of its kind. */
export const skillItemPath = (locale: SkillLocale, kind: SkillKind, slug: string): string =>
  `${skillKindPath(locale, kind)}#${slug}`

/** The Mechanics guide's tabs as an address names them (`?tab=`), Honor Duel's as the
 * Arena's does. */
const GUIDE_TABS = {
  heroes: 'heroes',
  phantimals: 'phantimals',
  artifacts: 'artifacts',
  'honor-duel': 'honorDuel',
} as const satisfies Record<'heroes' | SkillGroup, string>
type GuideTab = keyof typeof GUIDE_TABS

export const guideTabQuery = (tab: GuideTab): { tab: string } => ({ tab: GUIDE_TABS[tab] })

export const fromGuideTabQuery = ({ tab }: { tab?: unknown }): GuideTab | null =>
  (Object.keys(GUIDE_TABS) as GuideTab[]).find((key) => GUIDE_TABS[key] === tab) ?? null
