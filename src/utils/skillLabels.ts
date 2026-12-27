import { ENERGY_KEY, energyAboveLabel, isEnergyPick, type MechanicPick } from '@/lib/mechanics'
import { MECHANIC_TAGS } from '@/lib/mechanicTags'
import { orderModifiers, tagPick } from '@/lib/tags'
import type { AppLocale, SkillLocale } from '@/lib/types/i18n'
import type { PvpTeam } from '@/lib/types/pvp'
import type {
  SkillTerms,
  SlotKey,
  SlotNumbers,
  SlotValues,
  TagPick,
  TagPin,
} from '@/lib/types/skill'
import { loadAppLocales, loadCharacterLocales, loadGameLocales } from '@/utils/localeLoader'
import { getSkillFile } from '@/utils/skillLocale'
import { loadTagVocabulary, modifierKind } from '@/utils/tagData'

/** App-locale label for a key (tag name, slot prefix, etc.); falls back to the key. */
export function appLabel(key: string, lang: AppLocale): string {
  return loadAppLocales()[key]?.[lang] ?? key
}

/** The label of an `app.<key>` translation key in `lang`, for a control drawn
 * in a language other than the site's. */
export const appKeyLabel = (key: string, lang: AppLocale): string =>
  appLabel(key.replace(/^app\./, ''), lang)

// Chinese and Japanese set words and sentences side by side with no space
// between them.
export const textGap = (lang: AppLocale): string => (lang === 'zh' || lang === 'ja' ? '' : ' ')

/** A modifier's label under a tag in two parts, for a list that sets a hero's
 * name apart: "<Hero> Synergy" is `hero` plus `rest`, or `hero` alone where the
 * tag is about the hero. Any other modifier is all `rest`, and one that is a tag
 * itself reads as that tag. */
export function modifierLabelParts(
  mod: string,
  tag: string,
  lang: AppLocale,
): { hero?: string; rest: string } {
  if (modifierKind(mod) !== 'hero') return { rest: appLabel(mod, lang) }
  const hero = curatedHeroName(mod, lang)
  if (MECHANIC_TAGS.get(tag)?.namesHeroes) return { hero, rest: '' }
  return { hero, rest: `${textGap(lang)}${appLabel('synergy', lang)}` }
}

/** An artifact's season, 0 for the ones from before the first. */
export const seasonName = (season: number, lang: AppLocale): string =>
  season === 0 ? appLabel('pre-season', lang) : `${gameLabel('season', lang)} ${season}`

export function modifierLabel(mod: string, tag: string, lang: AppLocale): string {
  const { hero = '', rest } = modifierLabelParts(mod, tag, lang)
  return hero + rest
}

/** A tag with its modifiers, in the order its menu lists them: "Debuff",
 * "Debuff (Global, Eryndor Synergy)". */
export function tagPickLabel(pick: TagPick, lang: AppLocale): string {
  const tag = appLabel(pick.tag, lang)
  if (pick.mods.length === 0) return tag
  const mods = orderModifiers(pick.mods, modifierKind)
  return `${tag} (${mods.map((mod) => modifierLabel(mod, pick.tag, lang)).join(', ')})`
}

/** A tag named by itself. One that shows as one entry includes its modifier
 * ("Ult (Opening)"). */
export function tagLabel(tag: string, lang: AppLocale): string {
  return tagPickLabel(tagPick(tag, loadTagVocabulary()), lang)
}

/** A mechanic named by itself: a tag, or the energy filter ("Init Energy"). */
export function mechanicLabel(key: string, lang: AppLocale): string {
  return key === ENERGY_KEY ? appLabel(key, lang) : tagLabel(key, lang)
}

/** A pick as a filter reads: a tag pick's label, or "Init Energy > 500". */
export function mechanicPickLabel(pick: MechanicPick, lang: AppLocale): string {
  return isEnergyPick(pick)
    ? `${appLabel(ENERGY_KEY, lang)} ${energyAboveLabel(pick.energyAbove)}`
    : tagPickLabel(pick, lang)
}

/** Game-locale label (faction, class, stat); falls back to the key. */
export function gameLabel(key: string, lang: AppLocale): string {
  return loadGameLocales()[key]?.[lang] ?? key
}

// Chrome labels for slot chips (search-result cards, the search overlay).
const SLOT_LABEL_KEY: Record<SlotKey, string> = {
  ultimate: 'ultimate',
  skill2: 'skill-2',
  skill3: 'skill-3',
  mastery: 'hero-focus',
  ex: 'ex-skill',
  awakening: 'enhance-force',
}

export function slotLabel(slot: SlotKey, lang: AppLocale): string {
  return appLabel(SLOT_LABEL_KEY[slot], lang)
}

/** Where a tag comes from: a skill, or the season charm. */
export const pinLabel = (pin: TagPin, lang: AppLocale): string =>
  pin === 'charm' ? appLabel(pin, lang) : slotLabel(pin, lang)

/** Hero display name in a skill-text language: the data pack's `_hero.name` in
 * every language (falling back to the curated en name, then the slug). The
 * single copy of this fallback chain, shared by the skill header, the Skills
 * hero list, search index, and page meta. Curated character-locale names stay
 * on chrome surfaces (pickers, search-result cards) and as search aliases. */
export function heroDisplayName(slug: string, lang: SkillLocale): string {
  return getSkillFile(lang, slug)?._hero?.name ?? loadCharacterLocales()[slug]?.en ?? slug
}

/** Curated chrome-locale hero name, for surfaces that speak the app language
 * (the Mechanics guide, search-overlay alt text and recents, result ordering). */
export function curatedHeroName(slug: string, lang: AppLocale): string {
  return loadCharacterLocales()[slug]?.[lang] ?? slug
}

/** A team's label on the guide: the report's own in a language the report is
 * written in, otherwise its heroes by name, in portrait order. */
export function pvpTeamName(team: PvpTeam, lang: AppLocale): string {
  return team.name[lang] ?? team.heroes.map((slug) => curatedHeroName(slug, lang)).join('/')
}

// Heading composition per slot: names come from each slot's `n` and the
// ultimate/ex prefixes from the language's terms (the game's official
// slot-type labels). The app-locale
// entries below stand in for a missing name only; chrome surfaces
// (search-result labels) keep using app-locale labels by design.
//   ultimate / ex        →  "<term>: <name>"
//   skill2 / skill3      →  just <name>  (name carries the slot)
//   mastery / awakening  →  `n`          (invariant in-game skill name)
const INVARIANT_NAME_KEY: Partial<Record<SlotKey, string>> = {
  mastery: 'hero-focus',
  awakening: 'enhance-force',
}

export function headingFor(
  slotKey: SlotKey,
  name: string | null | undefined,
  lang: AppLocale,
  terms: SkillTerms,
): string {
  const invariantKey = INVARIANT_NAME_KEY[slotKey]
  if (invariantKey) return name?.trim() || appLabel(invariantKey, lang)

  const trimmedName = name?.trim() ?? ''
  if (slotKey !== 'ultimate' && slotKey !== 'ex') return trimmedName || slotKey
  const prefix = terms[slotKey]
  return trimmedName ? `${prefix}: ${trimmedName}` : prefix
}

// A label template split around its value, so the value can be styled apart.
// `values` is the Lv1 figure and each later level's change; the component
// draws an arrow between them.
export interface SkillMetaItem {
  before: string
  values: string[]
  after: string
}

const fillTemplate = (template: string, token: string, values: string[]): SkillMetaItem => {
  const at = template.indexOf(token)
  return { before: template.slice(0, at), values, after: template.slice(at + token.length) }
}

// A value's Lv1 figure followed by each later level's change, in level order.
function valueChain<K extends keyof SlotValues>(
  numbers: SlotNumbers,
  key: K,
): NonNullable<SlotValues[K]>[] {
  const later = Object.entries(numbers.levels ?? {})
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([, values]) => values[key])
  return [numbers[key], ...later].filter((v): v is NonNullable<SlotValues[K]> => v !== undefined)
}

/** Cooldown and range items for a skill, in the game's skill-panel wording
 * from `_terms.json`. The cooldown template has one line per value
 * (`{cooldown}`, `{initialCooldown}`), and a line whose value is absent is
 * dropped. Values are bare numbers, as the game shows them, and a value that a
 * later level changes carries its whole chain. A global range fills the range
 * template with the game's word for it. `initialEnergy` is the hero's, which
 * the game's panel shows last on the ultimate. */
export function skillMetaItems(
  numbers: SlotNumbers | undefined,
  terms: SkillTerms | undefined,
  initialEnergy?: number,
): SkillMetaItem[] {
  if (!terms) return []
  const items: SkillMetaItem[] = []
  if (numbers) {
    const cooldowns: Record<string, string[]> = {
      '{cooldown}': valueChain(numbers, 'cooldown').map(String),
      '{initialCooldown}': valueChain(numbers, 'initialCooldown').map(String),
    }
    for (const line of terms.cooldown.split('\n')) {
      const token = Object.keys(cooldowns).find((t) => line.includes(t))
      const values = token === undefined ? [] : cooldowns[token]!
      if (token && values.length > 0) items.push(fillTemplate(line, token, values))
    }
    const ranges = valueChain(numbers, 'range').map((r) =>
      r === 'global' ? terms.rangeGlobal : String(r),
    )
    if (ranges.length > 0) items.push(fillTemplate(terms.range, '{range}', ranges))
  }
  if (initialEnergy !== undefined) {
    items.push(fillTemplate(terms.initialEnergy, '{energy}', [String(initialEnergy)]))
  }
  return items
}
