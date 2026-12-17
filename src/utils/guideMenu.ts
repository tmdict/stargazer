/* The guide's pages as the top bar's Guide menu lists them, section by
 * section, each with the line the guide index sets beside it. The menu, the
 * guide index and the search read the same list. */

import { PVP_SEASONS } from '@/content/pvp/seasons'
import {
  guidePath,
  HD_INTERACTIONS_PATH,
  HD_SHOP_PATH,
  HD_SHOP_PROBABILITY_PATH,
  SL_GENERATOR_PATH,
  WWW_PATH,
} from '@/lib/guide'
import { pvpReportHref } from '@/lib/pvp/summary'
import type { AppLocale } from '@/lib/types/i18n'
import { interpolate } from '@/utils/interpolate'
import { appLabel } from '@/utils/skillLabels'

// A page by its route name: its address, and the text keys of its name and of
// the line beside it.
export const GUIDE_MENU_PAGES = {
  'guide-sl': { to: SL_GENERATOR_PATH, title: 'sl-title', blurb: 'sl-blurb' },
  'guide-www': { to: WWW_PATH, title: 'www-title', blurb: 'www-blurb' },
  'guide-hd-shop': { to: HD_SHOP_PATH, title: 'shop-title-short', blurb: 'guide-hd-shop-blurb' },
  'guide-hd-shop-probability': {
    to: HD_SHOP_PROBABILITY_PATH,
    title: 'shop-probability-title-short',
    blurb: 'guide-hd-shop-probability-blurb',
  },
  'guide-hd-interactions': {
    to: HD_INTERACTIONS_PATH,
    title: 'duel-interactions-title-short',
    blurb: 'guide-hd-interactions-blurb',
  },
  'guide-upgrades': {
    to: guidePath('upgrades'),
    title: 'upgrades',
    blurb: 'guide-upgrades-blurb',
  },
  'guide-factions': {
    to: guidePath('factions'),
    title: 'faction-bonus',
    blurb: 'guide-factions-blurb',
  },
  'guide-damage': { to: guidePath('damage'), title: 'damage-types', blurb: 'guide-damage-blurb' },
  'guide-glossary': {
    to: guidePath('glossary'),
    title: 'glossary',
    blurb: 'guide-glossary-blurb',
  },
  'guide-mechanics': {
    to: guidePath('mechanics'),
    title: 'mechanics',
    blurb: 'guide-mechanics-blurb',
  },
} as const

type GuidePageName = keyof typeof GUIDE_MENU_PAGES

export interface GuideMenuEntry {
  // A page's route name, or `report-<season>` for a season report.
  key: string
  label: string
  blurb: string
  to: string
  // A season report: a page of its own, which the browser loads.
  outside?: boolean
  // The season being played.
  live?: boolean
}

export interface GuideMenuSection {
  key: string
  label: string
  entries: GuideMenuEntry[]
}

export function guideMenu(lang: AppLocale): GuideMenuSection[] {
  const label = (key: string): string => appLabel(key, lang)
  const pages = (...names: GuidePageName[]): GuideMenuEntry[] =>
    names.map((key) => {
      const { to, title, blurb } = GUIDE_MENU_PAGES[key]
      return { key, label: label(title), blurb: label(blurb), to }
    })
  return [
    {
      key: 'pvp',
      label: label('pvp'),
      entries: [
        ...pages('guide-sl', 'guide-www'),
        ...PVP_SEASONS.map(({ season, live }) => ({
          key: `report-${season}`,
          label: `${interpolate(label('season'), { n: season })} ${label('pvp-report')}`,
          blurb: label('pvp-report-blurb'),
          to: pvpReportHref(season, lang),
          outside: true,
          live,
        })),
      ],
    },
    {
      key: 'honor-duel',
      label: label('honor-duel'),
      entries: pages('guide-hd-shop', 'guide-hd-shop-probability', 'guide-hd-interactions'),
    },
    {
      key: 'general',
      label: label('general'),
      entries: pages(
        'guide-upgrades',
        'guide-factions',
        'guide-damage',
        'guide-glossary',
        'guide-mechanics',
      ),
    },
  ]
}
