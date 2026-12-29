// Honor Duel's equipment and artifacts: the data files, display names and
// pictures, and the data pack's text, the creatures' skills with it, one lazy
// chunk per language. Only the Honor Duel tab, the mode's popups, an Honor Duel
// board, the mode's Skills pages (skillItemsDuel.ts), the Mechanics guide, the
// shop calculator page and the interactions page import this module, so none of
// it loads until one of them is opened.
//
// An artifact the game has switched off for the mode sits in a folder named
// `inactive` beside the active ones, here and in the pack. Its name, picture
// and text read like an active one's, and only the guides name it: the lists
// and the board offer the active ones.

import { shallowReactive } from 'vue'

import type {
  DuelArtifact,
  DuelArtifactText,
  DuelEquipment,
  EquipmentTier,
  HonorDuelItem,
  HonorDuelText,
} from '@/lib/types/honorDuel'
import { APP_LOCALES, type AppLocale, type LocaleData, type SkillLocale } from '@/lib/types/i18n'
import { byStem } from './fileStem'
import { formatDisplayName } from './nameFormatting'
import { gameLabel, textGap } from './skillLabels'

const byId = <T extends { id: number }>(modules: Record<string, T>): T[] =>
  Object.values(modules).sort((a, b) => a.id - b.id)

export const duelEquipment: readonly DuelEquipment[] = byId(
  import.meta.glob<DuelEquipment>('@/data/hd/equipment/*.json', {
    eager: true,
    import: 'default',
  }),
)

export const duelArtifacts: readonly DuelArtifact[] = byId(
  import.meta.glob<DuelArtifact>('@/data/hd/artifact/*.json', {
    eager: true,
    import: 'default',
  }),
)

export const duelInactiveArtifacts: readonly DuelArtifact[] = byId(
  import.meta.glob<DuelArtifact>('@/data/hd/artifact/inactive/*.json', {
    eager: true,
    import: 'default',
  }),
)

const equipmentById = new Map(duelEquipment.map((item) => [item.id, item]))
const artifactById = new Map(duelArtifacts.map((item) => [item.id, item]))

// A board holds a piece or an artifact by its id; one that names none reads
// as none.
export const duelEquipmentById = (id: number): DuelEquipment | undefined => equipmentById.get(id)
export const duelArtifactById = (id: number): DuelArtifact | undefined => artifactById.get(id)

const names = {
  equipment: byStem(
    import.meta.glob<LocaleData>('@/locales/hd/equipment/*.json', {
      eager: true,
      import: 'default',
    }),
  ),
  artifact: {
    ...byStem(
      import.meta.glob<LocaleData>('@/locales/hd/artifact/*.json', {
        eager: true,
        import: 'default',
      }),
    ),
    ...byStem(
      import.meta.glob<LocaleData>('@/locales/hd/artifact/inactive/*.json', {
        eager: true,
        import: 'default',
      }),
    ),
  },
}

// The icons are cut-outs of differing shapes, so each is fitted inside a
// square instead of cropped to one.
const images = {
  equipment: byStem(
    import.meta.glob<string>('@/pack/images/hd/equipment/*.png', {
      query: { format: 'webp', quality: 80, w: 128, h: 128, fit: 'inside' },
      eager: true,
      import: 'default',
    }),
  ),
  artifact: {
    ...byStem(
      import.meta.glob<string>('@/pack/images/hd/artifact/*.png', {
        query: { format: 'webp', quality: 80, w: 128, h: 128, fit: 'inside' },
        eager: true,
        import: 'default',
      }),
    ),
    ...byStem(
      import.meta.glob<string>('@/pack/images/hd/artifact/inactive/*.png', {
        query: { format: 'webp', quality: 80, w: 128, h: 128, fit: 'inside' },
        eager: true,
        import: 'default',
      }),
    ),
  },
}

/** The item of a file name in src/data/hd/: an artifact, switched off or not,
 * or a piece of equipment. */
export const duelItemByName = (name: string): HonorDuelItem | null => {
  const artifact = [...duelArtifacts, ...duelInactiveArtifacts].find((one) => one.name === name)
  if (artifact) return { kind: 'artifact', item: artifact }
  const piece = duelEquipment.find((one) => one.name === name)
  return piece ? { kind: 'equipment', item: piece } : null
}

export const duelItemName = ({ kind, item }: HonorDuelItem, locale: AppLocale): string =>
  names[kind][item.name]?.[locale] || formatDisplayName(item.name)

/** Whether a search matches a name in any of the site's languages. */
export const matchesName = (query: string, name: (locale: AppLocale) => string): boolean => {
  const text = query.trim().toLowerCase()
  return !text || APP_LOCALES.some((locale) => name(locale).toLowerCase().includes(text))
}

export const matchesDuelItem = (item: HonorDuelItem, query: string): boolean =>
  matchesName(query, (locale) => duelItemName(item, locale))

/** An artifact's effect at a level, from 1. A level past the last the text
 * holds reads as the last. */
export const duelLevelText = (text: DuelArtifactText, level: number): string | undefined =>
  text.levels[Math.min(level, text.levels.length) - 1]

/** A tier of equipment as the game names it ("Rare Equipment"). */
export const equipmentTierLabel = (tier: EquipmentTier, locale: AppLocale): string =>
  [gameLabel(tier, locale), gameLabel('equipment', locale)].join(textGap(locale))

/** What stands beside the item's name: "Epic Equipment". */
export const duelItemKind = ({ kind, item }: HonorDuelItem, locale: AppLocale): string =>
  kind === 'equipment' ? equipmentTierLabel(item.tier, locale) : gameLabel('duel-artifact', locale)

/** The item's picture, or undefined where the data pack holds none. */
export const duelItemImage = ({ kind, item }: HonorDuelItem): string | undefined =>
  images[kind][item.name]

// Each language folder holds an index.ts, written by npm run data, that joins
// the folder's files into one chunk.
const textChunks = import.meta.glob<HonorDuelText>('@/pack/text/hd/*/index.ts', {
  import: 'default',
})

// Shallow: the text itself never changes.
const heldText = shallowReactive(new Map<SkillLocale, HonorDuelText>())
const textPromises = new Map<SkillLocale, Promise<HonorDuelText>>()

/** One language's text, or null where the data pack holds none for it; the
 * creatures' file alone may be absent (DUEL_CREATURE_TEXT_IN_PACK), and their
 * list is then empty. Rejects only when the download fails, so a caller can
 * tell that from text the pack lacks. */
export function loadHonorDuelText(lang: SkillLocale): Promise<HonorDuelText | null> {
  const pending = textPromises.get(lang)
  if (pending) return pending
  const loader = textChunks[`/src/pack/text/hd/${lang}/index.ts`]
  if (!loader) return Promise.resolve(null)
  const promise = loader().then((text) => {
    heldText.set(lang, text)
    return text
  })
  // A failed load is dropped so the next call asks again.
  promise.catch(() => textPromises.delete(lang))
  textPromises.set(lang, promise)
  return promise
}

/** One language's text without waiting; null until loadHonorDuelText has
 * brought it. */
export const getHonorDuelText = (lang: SkillLocale): HonorDuelText | null =>
  heldText.get(lang) ?? null
