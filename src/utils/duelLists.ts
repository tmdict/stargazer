import type { HonorDuelItem } from '@/lib/types/honorDuel'
import type { AppLocale } from '@/lib/types/i18n'
import { appLabel, gameLabel } from '@/utils/skillLabels'

/** A list of the Honor Duel tab: the mode's units, or one kind of its items. */
export type DuelList = 'units' | HonorDuelItem['kind']

/** The Honor Duel tab's lists in the order they are shown, labelled in `lang`. */
export const duelLists = (lang: AppLocale): { key: DuelList; label: string }[] => [
  { key: 'units', label: appLabel('units', lang) },
  { key: 'artifact', label: gameLabel('duel-artifact', lang) },
  { key: 'equipment', label: gameLabel('equipment', lang) },
]
