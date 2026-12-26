// One line on what each mechanic means. Only the Mechanics guide shows it, so it
// loads with that page.

import type { AppLocale, LocaleData } from '@/lib/types/i18n'
import { byStem } from './fileStem'

const meanings = byStem(
  import.meta.glob<LocaleData>('@/locales/mechanic/*.json', { eager: true, import: 'default' }),
)

export const mechanicMeaning = (tag: string, lang: AppLocale): string => meanings[tag]?.[lang] ?? ''
