import type { ComputedRef, InjectionKey } from 'vue'

import type { AppLocale } from '@/lib/types/i18n'

// Computed so modal locale switches propagate to descendant <SkillSnippet>s.
// Stays AppLocale: snippets resolve their strings from the app locales,
// so the provider passes the locale of the snippet file actually rendered.
export const SkillLangKey: InjectionKey<ComputedRef<AppLocale>> = Symbol('SkillLang')
