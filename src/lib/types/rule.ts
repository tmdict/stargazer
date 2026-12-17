// A placement rule: what the placement engine wants from one effect of the unit
// whose data file holds it, or from where the unit stands, when the battle
// starts. Where the effect lands is the unit's skill's to say, so a rule names
// only the aim, and the lists and weights it names are valued outside it. An
// effect Stargazer draws no skill for, such as a charm's, names its tile
// instead, as does one the battle aims, such as Reinier's swap, which takes any
// teammate next to him whose tile an enemy tile mirrors.
export type RuleTeam = 'ally' | 'enemy'

// Where an effect that names its tile acts: on the unit behind or in front of
// its holder, on the tiles around it, on the other tiles of its row, on the
// tiles mirroring its own side's tiles around it, or on those of its own side's
// tiles around it that a tile of the other side mirrors.
type RuleTile = 'behind' | 'front' | 'around' | 'row' | 'mirror-around' | 'around-mirrored'

// The holder in the back half of the ally tiles, or in the front half, as a
// lean measures them. Either reads no effect, so it needs no skill.
export type HalfGoal = 'back' | 'front'

export type RuleGoal =
  // others: the share of the goal met on a hero the list does not rank first,
  // none when unset. listed: only the list's heroes count, so a team with none
  // of them takes no other list in its place, and a hard rule is kept on one of
  // them alone.
  | { target: string; others?: number; listed?: true }
  | { avoid: string }
  | { include: string }
  // The enemy units the effect lands on: how often one of them is a hero
  // above the named list's line, as the enemy is seen to stand on the map.
  | { strike: string }
  | { atMost: number }
  // sameFaction: the units counted also share one faction. nonHero: the share of
  // the goal met when a unit other than the team's heroes, such as a phantimal,
  // is among them, all of it when unset. least: how many of the team's heroes
  // among the units counted keep a hard rule, the whole goal when unset.
  | { exactly: number; sameFaction?: true; nonHero?: number; least?: number }
  // A bare most counts the enemy tiles among the tiles the effect marks, walls
  // the walls on the enemy's side among them, and allies our units on them.
  | 'most'
  | { most: 'walls' | 'allies' }
  // The holder's own other body, such as Phraesto's Illusion, on the tiles.
  | 'companion'
  | HalfGoal
  | 'none'

export interface Rule {
  team: RuleTeam
  goal: RuleGoal
  tile?: RuleTile
  // How many tiles out an around tile reaches, 1 when unset.
  distance?: number
  // Which body's effect the rule reads: the holder's own other body in place
  // of the holder, for an effect each body gives on its own. A tile rule reads
  // from that body's tile, and any other rule the tiles the skill marks for it.
  from?: 'companion'
  // Absent only for a goal of none, which scores nothing.
  weight?: string
  // A hard rule, on a target or an exactly goal: a placement that keeps it
  // comes before every placement that breaks it, whatever the weights say, and
  // a generated team stands only on a map where one placement keeps all of its
  // hard rules. A target keeps it by reaching any hero of the team, or with
  // `listed` any on its list, whose other body counts as the hero and a
  // phantimal never; an exactly goal by the units it counts, or with `least` by
  // that many heroes among them, where meeting the whole goal then comes next,
  // still ahead of the weights.
  hard?: true
  note: string
}
