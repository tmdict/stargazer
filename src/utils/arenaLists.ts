import { loadCharms } from '@/lib/dataLoader'
import { OPENING_IN_PACK } from '@/lib/opening/pack'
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
  { key: 'opening', label: 'opening', tab: 'opening' },
] as const

/** A list of the Arena tab. */
export type ArenaList = (typeof LISTS)[number]['key']

// A copy of the site with no charms has no Charms list, and one whose data pack
// lacks the opening table no Opening list.
const offered = () =>
  LISTS.filter(({ key }) =>
    key === 'charms' ? loadCharms().length > 0 : key !== 'opening' || OPENING_IN_PACK,
  )

/** The Arena tab with its lists, labelled in `lang`. `opening` adds the Opening
 * list, which plays one board and so is the Arena page's alone. */
export const arenaTab = (lang: AppLocale, opening = false) => ({
  key: ARENA_TAB,
  label: appLabel('arena', lang),
  secondary: offered()
    .filter(({ key }) => opening || key !== 'opening')
    .map(({ key, label }) => ({ key, label: appLabel(label, lang) })),
})

/** The Arena page's `?tab=` value that opens `list`. */
export const tabOfArenaList = (list: ArenaList): string =>
  LISTS.find(({ key }) => key === list)!.tab

/** The list a `?tab=` value of the Arena page opens, if it names one. */
export const arenaListOfTab = (tab: unknown): ArenaList | undefined =>
  offered().find((list) => list.tab === tab)?.key
