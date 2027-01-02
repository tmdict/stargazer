import type { Rule } from './rule'

// Slot order matches in-game order and is also the render order in SkillSections.
export const SLOT_ORDER = ['ultimate', 'skill2', 'skill3', 'mastery', 'ex', 'awakening'] as const

export type SlotKey = (typeof SLOT_ORDER)[number]

// A tag pins a skill slot's level or, when it comes from the hero's charm, a
// charm tier (1-4).
export type TagPin = SlotKey | 'charm'

// One effect: where it is pinned and the modifiers that describe it. Two
// separate effects on one skill level are two attachments, so modifiers on the
// same attachment always belong to the same effect. A buff or a protection says
// who gets it, `self`, `ally` or both, and its reach (`single`, `aoe`, `global`)
// is about what allies get. An artifact belongs to no unit, so it never gives
// `self`.
export type TagAttachment = { readonly [K in TagPin]?: number } & {
  readonly mods?: readonly string[]
}

// Readonly so the type aligns with Vite's deeply-frozen JSON imports.
export type CharacterTags = Readonly<Record<string, readonly TagAttachment[]>>

// Where the text of a phantimal, an artifact or an Honor Duel item carries an
// effect. One with skills names the skill by its place in the game's order, so
// `skill2` is its second skill and not a hero's Skill 1, which is why these
// places are read apart from a hero's. One with a single text has the level
// alone.
export const ITEM_PINS = ['level', 'skill1', 'skill2', 'skill3', 'skill4', 'skill5'] as const
export type ItemPin = (typeof ITEM_PINS)[number]

export type ItemTagAttachment = { readonly [K in ItemPin]?: number } & {
  readonly mods?: readonly string[]
}

export type ItemTags = Readonly<Record<string, readonly ItemTagAttachment[]>>

// A tag and the modifiers one of its attachments must all carry: what a tag
// filter, a chip and a tag link each stand for.
export interface TagPick {
  readonly tag: string
  readonly mods: readonly string[]
}

// A hero's skill text in one language. Only an Exclusive Equipment that can be
// refined has `r`.
export interface SkillRefineEntry {
  t: number // tier
  d: string
}

export interface SkillLocaleSlot {
  n?: string | null
  d: string[]
  r?: SkillRefineEntry[]
}

// `_hero` names the hero on skill pages and in the search index, in every
// language (curated character locales stay on chrome surfaces and as search
// aliases).
export type SkillLocaleFile = {
  _hero?: { name: string }
} & Partial<Record<SlotKey, SkillLocaleSlot>>

// The game's own words round skill text, in one language: heading prefixes for
// two slots, and the templates of the numbers shown with a skill.
export interface SkillTerms {
  ultimate: string
  ex: string
  cooldown: string
  range: string
  rangeGlobal: string
  initialEnergy: string
}

// The numbers shown with a skill. The app renders whatever is present. Cooldowns
// are seconds, range is tiles.
export interface SlotValues {
  cooldown?: number
  initialCooldown?: number
  range?: number | 'global'
}

// The first level's values, plus per later level only the values it changes.
export interface SlotNumbers extends SlotValues {
  levels?: Record<number, SlotValues>
}

export type SkillNumbers = Record<string, Partial<Record<SlotKey, SlotNumbers>>>

// The game's own words for its stats and for the keywords in skill text, in one
// language and in the game's order. A keyword the game doesn't name has no `n`,
// and one it only shows a picture for has no `d`.
export interface GlossaryStat {
  key: string
  n: string
  d: string
}

export interface GlossaryKeyword {
  key: string
  n?: string
  d?: string
}

export interface SkillGlossary {
  stats: GlossaryStat[]
  keywords: GlossaryKeyword[]
}

// The current season's charm text in one language, once per charm because several
// heroes share one. A charm's descriptions are in the order of `tiers`.
export interface SkillCharms {
  tiers: string[]
  charms: Record<string, string[]>
}

// The season's charm types in the game's order, each with its name and its bonus
// lines.
export type SkillCharmTypes = Record<string, { name: string; bonus: string[] }>

// The permanent and the seasonal artifacts' text in one language, `levels[i]`
// being level i+1.
export type SkillArtifacts = Record<string, { name: string; levels: string[] }>

// The phantimals' text in one language, each skill's `levels[i]` being level i+1.
export type SkillPhantimals = Record<
  string,
  { name: string; skills: { name: string; levels: string[] }[] }
>

// All of one language's skill text once loaded. `charms` is null while no season
// has any.
export interface SkillLanguage {
  heroes: Record<string, SkillLocaleFile>
  terms: SkillTerms
  glossary: SkillGlossary
  charms: SkillCharms | null
  charmTypes: SkillCharmTypes
  artifacts: SkillArtifacts
  phantimals: SkillPhantimals
}

// Each hero's season charm, with its charm types in the game's order and the one
// the game recommends.
export interface HeroCharm {
  charm: string
  types?: string[]
  recommended?: string
}

export interface HeroCharms {
  heroes: Record<string, HeroCharm>
}

// On-disk shape of src/data/seasonal/charm/<id>.json, written by hand: a file
// exists only for a charm with tags or rules.
export interface CharmFile {
  id: string
  tags?: CharmTags
  rules?: readonly Rule[]
}

// A charm of the pack's hero list with the heroes sharing it, and its file's
// fields when it has one.
export interface CharmData extends CharmFile {
  heroes: string[]
}

// A charm's hand-written tags: tag → every tier (1-4) whose text carries the
// effect, and the modifiers that describe it. Each tier's text is complete on
// its own, unlike a skill level's upgrade line, so an effect a charm has from
// Elite lists all four. Joined to each sharing hero's tags at load time.
export interface CharmTag {
  readonly tiers: readonly number[]
  readonly mods?: readonly string[]
}

export type CharmTags = Readonly<Record<string, CharmTag>>
