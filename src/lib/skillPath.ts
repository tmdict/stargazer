// Relative import: vite.config.ts loads this file without the `@` alias.

import type { SkillLocale } from './types/i18n.ts'

export const skillPath = (locale: SkillLocale, slug: string): string => `/${locale}/skill/${slug}`

/** A skill-text page's address in another language. */
export const skillTextPathIn = (locale: SkillLocale, path: string): string =>
  path.replace(/^\/[^/]+/, `/${locale}`)
