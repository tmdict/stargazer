// The Opening list's words, with the names of the units that join a battle at its
// start. They load with the list.

import type { AppLocale, LocaleData } from '@/lib/types/i18n'
import { byStem } from './fileStem'
import { interpolate } from './interpolate'

const words = byStem(
  import.meta.glob<LocaleData>('@/locales/opening/*.json', { eager: true, import: 'default' }),
)

export const openingText = (
  key: string,
  lang: AppLocale,
  vars: Record<string, string | number> = {},
): string => interpolate(words[key]?.[lang] ?? key, vars)
