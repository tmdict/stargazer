/* The name and sentence of each effect the mode map lists give a board, in the
 * site's languages. They come with the data pack, so there is none without it. */

import texts from '@/pack/text/map-effect/index'
import type { AppLocale } from './types/i18n'

export interface MapEffectText {
  name: string
  text: string
}

export const mapEffectText = (effect: string, locale: AppLocale): MapEffectText | undefined =>
  texts[effect]?.[locale]
