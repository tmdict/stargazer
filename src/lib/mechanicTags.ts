/* Every mechanic tag a hero, charm or item file may use, with the modifiers an
 * effect under it may carry and where it shows. Its name is the locale text of
 * its key. Plain data without imports, so that a script can read it without the
 * site's loaders. */

/** The Mechanics guide's groups, in its order. */
export type TagGroup =
  | 'buffs'
  | 'protection'
  | 'control'
  | 'debuffs'
  | 'denial'
  | 'damage'
  | 'energy'
  | 'targeting'
  | 'other'

interface MechanicTag {
  readonly group: TagGroup
  /** The modifiers it may carry: words, heroes and other tags. */
  readonly mods?: readonly string[]
  /** The one modifier every effect under it carries, which its name includes:
   * "Ult (Opening)". */
  readonly fixed?: string
  /** The heroes among its modifiers are what the effect is about, so they show
   * on chips, by name alone: "Hero Synergy (Silvina)". Under any other tag a
   * hero reads "Eryndor Synergy" and stays off the chips. */
  readonly namesHeroes?: true
  /** The tags among its modifiers are what the hero gains from, so the guide
   * leads on to the heroes who bring them. */
  readonly gainsFromTags?: true
  /** One of the small set the filter menus and hero pages show. The Mechanics
   * guide shows every tag, and a link can name any. */
  readonly menu?: true
  /** Nothing has it yet. */
  readonly reserved?: true
  /** Other names the Mechanics guide's search finds it by. */
  readonly aliases?: readonly string[]
}

const TAGS: Readonly<Record<string, MechanicTag>> = {
  haste: {
    group: 'buffs',
    mods: ['self', 'ally', 'opening', 'single', 'aoe', 'global'],
    menu: true,
    aliases: ['speed'],
  },
  'temp-buff': {
    group: 'buffs',
    mods: ['self', 'ally', 'opening', 'single', 'aoe', 'global', 'orion', 'perseus'],
    menu: true,
    aliases: ['temporary stat buff'],
  },
  'atk-up': { group: 'buffs', mods: ['self', 'ally'], aliases: ['attack up'] },
  'atk-spd-up': { group: 'buffs', mods: ['self', 'ally'], aliases: ['attack speed up'] },
  'phys-def-up': { group: 'buffs', mods: ['self', 'ally'], aliases: ['physical defense up'] },
  'magic-def-up': { group: 'buffs', mods: ['self', 'ally'], aliases: ['magic defense up'] },
  'ranged-def-up': { group: 'buffs', mods: ['self', 'ally'], aliases: ['ranged defense up'] },
  'max-hp-up': { group: 'buffs', mods: ['self', 'ally'] },
  'vitality-up': { group: 'buffs', mods: ['self', 'ally'] },
  'life-drain-up': { group: 'buffs', mods: ['self', 'ally'], aliases: ['lifesteal'] },
  'def-penetration-up': { group: 'buffs', mods: ['self', 'ally'], aliases: ['penetration up'] },
  'crit-up': { group: 'buffs', mods: ['self', 'ally'], aliases: ['crit dmg boost', 'crit rate'] },
  'execution-up': { group: 'buffs', mods: ['self'] },
  'resilience-up': { group: 'buffs', mods: ['self', 'ally'] },
  'range-up': { group: 'buffs', mods: ['self', 'ally'] },
  'move-spd-up': { group: 'buffs', mods: ['self', 'ally'], aliases: ['move speed up'] },
  'dmg-boost': { group: 'buffs', mods: ['self', 'ally'], aliases: ['damage increase'] },
  'normal-attack-up': { group: 'buffs', aliases: ['normal attack buffs'] },
  'crit-resist-up': { group: 'buffs', mods: ['self', 'ally'] },
  'healing-up': { group: 'buffs', mods: ['self', 'ally'] },
  'ult-dmg-up': { group: 'buffs', mods: ['self', 'ally'], aliases: ['ult damage increase'] },

  'cheat-death': {
    group: 'protection',
    mods: ['self', 'ally'],
    menu: true,
    aliases: ['fatal blow prevention', 'revive', 'revival', 'low-hp survival'],
  },
  invincibility: {
    group: 'protection',
    mods: ['self', 'ally', 'opening'],
    menu: true,
    aliases: ['opening invincibility'],
  },
  heal: {
    group: 'protection',
    mods: ['self', 'ally', 'atk-based', 'hp-based'],
    aliases: [
      'healers',
      'healing',
      'hp regen',
      'self-healing',
      'atk-based healing',
      'hp-based healing',
    ],
  },
  shield: {
    group: 'protection',
    mods: ['self', 'ally', 'atk-based', 'hp-based'],
    aliases: ['ally shields', 'self-shields', 'atk-based shields', 'hp-based shields'],
  },
  'dmg-reduction': {
    group: 'protection',
    mods: ['self', 'ally'],
    aliases: ['damage reduction'],
  },
  unaffected: {
    group: 'protection',
    mods: ['self', 'ally', 'opening'],
    aliases: ['control immunity', 'cc immunity', 'opening unaffected'],
  },
  'dmg-immunity': { group: 'protection', aliases: ['damage immunity', 'ultimate damage immunity'] },
  'after-defeat': { group: 'protection', aliases: ['post-death effects', 'undying'] },
  steadfast: { group: 'protection' },
  'dmg-redirect': { group: 'protection', aliases: ['damage redirection'] },
  dodge: {
    group: 'protection',
    mods: ['self', 'ally'],
    aliases: ['normal attack evasion', 'normal attack miss chance', 'dodge chance'],
  },
  cleanse: {
    group: 'protection',
    mods: ['self', 'ally', 'debuff', 'dispellable', 'control-effects'],
    aliases: ['purify', 'cc removal', 'debuff removal', 'any debuff', 'dispellable debuffs'],
  },
  'stat-down-immune': {
    group: 'protection',
    mods: ['ally'],
    aliases: ['debuff immunity', 'all stat debuffs'],
  },

  airborne: {
    group: 'control',
    mods: ['kazim'],
    menu: true,
    aliases: ['knockup', 'knock up', 'launch'],
  },
  stun: { group: 'control' },
  knockdown: { group: 'control', aliases: ['knock down'] },
  knockback: { group: 'control', aliases: ['knock back', 'push'] },
  immobilize: { group: 'control', aliases: ['immobilization', 'root'] },
  displacement: { group: 'control', aliases: ['pull'] },
  taunt: { group: 'control' },
  silence: { group: 'control' },
  blind: { group: 'control' },
  interruption: { group: 'control', aliases: ['interrupt'] },
  freeze: { group: 'control', aliases: ['frozen'] },
  entangle: { group: 'control', aliases: ['entanglement'] },
  fright: { group: 'control', aliases: ['fear'] },
  hypnotize: { group: 'control', aliases: ['hypnosis', 'sleep'] },
  imprison: { group: 'control', aliases: ['imprisonment'] },
  charmed: { group: 'control', aliases: ['charm'] },
  devour: { group: 'control' },
  disarm: { group: 'control' },
  confuse: { group: 'control', aliases: ['confusion'] },
  transform: { group: 'control', aliases: ['transformation', 'polymorph'] },
  bewitch: { group: 'control', aliases: ['bewitchment'] },

  debuff: {
    group: 'debuffs',
    mods: ['single', 'aoe', 'global', 'eryndor'],
    menu: true,
    aliases: ['stat debuff', 'other debuffs', 'weaken'],
  },
  'atk-down': { group: 'debuffs', aliases: ['attack down'] },
  'atk-spd-down': { group: 'debuffs', aliases: ['attack speed down'] },
  'phys-def-down': { group: 'debuffs', aliases: ['physical defense down', 'armor break'] },
  'magic-def-down': { group: 'debuffs', aliases: ['magic defense down'] },
  'ranged-def-down': { group: 'debuffs', aliases: ['ranged defense down'] },
  'haste-down': { group: 'debuffs' },
  'max-hp-down': { group: 'debuffs', aliases: ['max hp reduction'] },
  'move-spd-down': { group: 'debuffs', aliases: ['move speed down', 'slow'] },
  'range-down': { group: 'debuffs' },
  'crit-resist-down': { group: 'debuffs', aliases: ['crit dmg def'] },
  'dmg-taken-up': { group: 'debuffs', aliases: ['increased damage taken'] },
  'dmg-dealt-down': { group: 'debuffs', aliases: ['reduced damage dealt'] },
  'crit-dmg-down': { group: 'debuffs', reserved: true, aliases: ['crit dmg boost'] },

  'energy-denial': {
    group: 'denial',
    menu: true,
    aliases: [
      'energy disruption',
      'energy drain',
      'energy recovery efficiency',
      'energy regen on hit',
    ],
  },
  'heal-denial': {
    group: 'denial',
    menu: true,
    aliases: ['healing block', 'healing disruption', 'anti-heal'],
  },
  'ult-denial': {
    group: 'denial',
    menu: true,
    aliases: ['ultimate block', 'ultimate interruption', 'silence'],
  },
  'healing-received-down': {
    group: 'denial',
    aliases: ['anti-heal', 'healing reduced', 'reduced healing received', 'vitality down'],
  },
  'shield-breaker': {
    group: 'denial',
    aliases: ['shield block', 'shield break', 'bonus damage to shielded enemies'],
  },
  'buff-removal': {
    group: 'denial',
    aliases: ['dispel', 'purge', 'stat buff removal', 'max hp buff removal'],
  },

  dot: {
    group: 'damage',
    mods: ['shadewing'],
    menu: true,
    aliases: ['continuous damage', 'damage over time', 'burn', 'poison'],
  },
  'true-damage': { group: 'damage', aliases: ['ignores defense', 'grants allies true damage'] },
  'hp-damage': {
    group: 'damage',
    mods: ['max-hp', 'current-hp', 'lost-hp'],
    aliases: ['scales with enemy hp', 'percent hp damage', 'max hp', 'current hp', 'lost hp'],
  },
  'own-hp-damage': {
    group: 'damage',
    mods: ['max-hp', 'current-hp', 'lost-hp'],
    aliases: ['scales with own hp', 'max hp', 'current hp', 'lost hp'],
  },
  'hp-loss': { group: 'damage', mods: ['self'], aliases: ['absolute hp loss'] },
  'target-count-damage': { group: 'damage', aliases: ['scales with target count'] },
  execute: { group: 'damage', menu: true, aliases: ['instant defeat', 'extermination'] },

  'energy-battery': { group: 'energy', menu: true, aliases: ['energy support'] },
  'energy-recovery-up': {
    group: 'energy',
    mods: ['self', 'ally'],
    aliases: ['energy recovery efficiency', 'energy on hit', 'energy refund'],
  },
  ult: {
    group: 'energy',
    mods: ['opening'],
    fixed: 'opening',
    menu: true,
    aliases: ['opening ultimate'],
  },
  'energy-only-ult': {
    group: 'energy',
    aliases: [
      'requires energy to cast',
      'needs energy to ult',
      'insta-ult',
      'instant ultimate',
      'crimson abyss',
    ],
  },

  'special-target': { group: 'targeting', menu: true, aliases: ['special targeting'] },
  'target-top-dmg': { group: 'targeting', aliases: ['highest damage dealt'] },
  'target-rearmost': { group: 'targeting', aliases: ['backline'] },
  'target-farthest': { group: 'targeting' },
  'target-symmetrical': { group: 'targeting', aliases: ['mirrored tile'] },
  'target-weakest': { group: 'targeting', aliases: ['lowest hp'] },
  'target-most-damaged': { group: 'targeting', aliases: ['targets enemy with most damage taken'] },
  'target-healthiest': { group: 'targeting', aliases: ['highest hp'] },
  'target-healers': { group: 'targeting' },
  'target-most': { group: 'targeting', aliases: ['targets the most enemies'] },
  'target-line': { group: 'targeting' },
  'target-all': { group: 'targeting', aliases: ['global'] },
  'target-marked': { group: 'targeting', aliases: ['targets all marked enemies'] },
  'low-priority': { group: 'targeting' },

  summon: { group: 'other', menu: true, aliases: ['unit summoning'] },
  'summon-buff': { group: 'other', aliases: ['summon buffs'] },
  'defeat-synergy': { group: 'other', aliases: ['on kill'] },
  'hero-synergy': {
    group: 'other',
    mods: [
      'daimon',
      'frieren',
      'galahad',
      'gwyneth',
      'himmel',
      'isabella',
      'laios',
      'lucy',
      'marcille',
      'peggy',
      'shemira',
      'silvina',
      'taichi-agumon',
      'thoran',
      'ulmus',
      'yamato-gabumon',
      'zandrok',
    ],
    namesHeroes: true,
    aliases: ['specific hero needed'],
  },
  'buff-synergy': {
    group: 'other',
    mods: [
      'atk-spd-up',
      'atk-up',
      'crit-up',
      'haste',
      'magic-def-up',
      'phys-def-up',
      'temp-buff',
      'vitality-up',
    ],
    gainsFromTags: true,
    aliases: ['stat buff synergy', 'temporary stat buff', 'haste', 'atk spd', 'crit'],
  },
  'debuff-synergy': { group: 'other', aliases: ['stat debuff synergy'] },
  'control-synergy': {
    group: 'other',
    mods: ['airborne', 'displacement', 'interruption', 'knockdown'],
    gainsFromTags: true,
    aliases: ['cc synergy'],
  },
  'heal-synergy': { group: 'other', aliases: ['healing synergy'] },
  'shield-synergy': { group: 'other' },
  'normal-attack-replaced': { group: 'other', aliases: ['transformed normal attacks'] },
  'enhanced-normal-attack': { group: 'other' },
  reposition: { group: 'other', aliases: ['roaming', 'dash', 'teleport'] },
  'charge-at-enemy': { group: 'other', aliases: ['charge toward enemies', 'dash'] },
}

export const MECHANIC_TAGS: ReadonlyMap<string, MechanicTag> = new Map(Object.entries(TAGS))
