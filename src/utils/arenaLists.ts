import { loadCharms } from '@/lib/dataLoader'
import type { AppLocale } from '@/lib/types/i18n'
import { appLabel } from '@/utils/skillLabels'

/** The key of the Arena tab, the side panel's tab for what a board is built from. */
export const ARENA_TAB = 'arena'

// The Arena tab's lists in the order they are shown: each one's key, the label
// it goes by, and its `?tab=` value on the Arena page. The value is a link
// format, so it is not the key where the two differ.
const LISTS = [
  { key: 'characters', label: 'heroes', tab: 'characters' },
  { key: 'seasonal', label: 'seasonal', tab: 'seasonal' },
  { key: 'charms', label: 'charms', tab: 'charms' },
  { key: 'maps', label: 'maps', tab: 'mapEditor' },
] as const

/** A list of the Arena tab. */
export type ArenaList = (typeof LISTS)[number]['key']

// A copy of the site with no charms has no Charms list.
const offered = () => (loadCharms().length ? LISTS : LISTS.filter(({ key }) => key !== 'charms'))

/** The Arena tab with its lists, labelled in `lang`. */
export const arenaTab = (lang: AppLocale) => ({
  key: ARENA_TAB,
  label: appLabel('arena', lang),
  secondary: offered().map(({ key, label }) => ({ key, label: appLabel(label, lang) })),
})

/** The Arena page's `?tab=` value that opens `list`. */
export const tabOfArenaList = (list: ArenaList): string =>
  LISTS.find(({ key }) => key === list)!.tab

/** The list a `?tab=` value of the Arena page opens, if it names one. */
export const arenaListOfTab = (tab: unknown): ArenaList | undefined =>
  offered().find((list) => list.tab === tab)?.key
