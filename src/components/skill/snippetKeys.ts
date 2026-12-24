import { computed, inject, type ComputedRef, type InjectionKey } from 'vue'

import type { SkillLocale } from '@/lib/types/i18n'

// The language a hero's notes show in. Computed so that a language switched on
// an open page or popup reaches the notes in it.
export const SkillLangKey: InjectionKey<ComputedRef<SkillLocale>> = Symbol('SkillLang')

/** The language to show a note in. English where no page or popup provides one,
 * as in the What's New drawings, so a note shown anywhere else needs the key
 * provided around it. */
export const useNoteLang = (): ComputedRef<SkillLocale> =>
  inject(
    SkillLangKey,
    computed(() => 'en' as const),
  )
