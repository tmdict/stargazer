import { computed, readonly, ref } from 'vue'

import { TOP_LEVELS, upgradeLevels } from '@/lib/characters/attributes'
import { withPick } from '@/lib/characters/upgradeLevels'
import { BASE_TEAM_SIZE } from '@/lib/grid'
import { isLeftOut, PVP_RULES } from '@/lib/pvp/leaveOut'
import {
  WWW_GAMES,
  type WwwGame,
  type WwwLevelAttr,
  type WwwSlotHero,
  type WwwTeamState,
} from '@/lib/pvp/www/match'
import { SIDES, type TeamSide } from '@/lib/pvp/www/panel'
import { useRosters } from '@/stores/rosters'

export interface WwwSlotAt {
  game: number
  side: TeamSide
  slot: number
}

const emptyTeam = (): WwwTeamState => ({
  heroes: Array.from({ length: BASE_TEAM_SIZE }, () => null),
  artifact: null,
})
const emptyGame = (): WwwGame => ({ a: emptyTeam(), b: emptyTeam() })

const other = (side: TeamSide): TeamSide => (side === 'a' ? 'b' : 'a')

/* Who Would Win?'s games and the slot the hero grid fills next. The page
 * starts with one game and holds up to WWW_GAMES, the games of a Supreme
 * League match. A side fields each hero and each artifact once over its
 * games, as a player does in a match, so its pickers leave out what it fields
 * in its other games. A hero added to Team A starts at the active roster's
 * levels and one added to Team B at the top levels, as the generator treats a
 * visitor and their opponents. The page has no records of heroes the always-on
 * PvP rules leave out (PVP_RULES), so such a roster hero comes in at Supreme+
 * with six stars, and the page says so. The games live in the page alone. */
export function useWwwGames() {
  const rosters = useRosters()
  const games = ref<WwwGame[]>([emptyGame()])
  // Always an empty slot, or null when they are all full.
  const target = ref<WwwSlotAt | null>({ game: 0, side: 'a', slot: 0 })

  const teamAt = (at: { game: number; side: TeamSide }): WwwTeamState =>
    games.value[at.game]![at.side]
  const heroIds = (at: { game: number; side: TeamSide }): number[] =>
    teamAt(at).heroes.flatMap((hero) => (hero ? [hero.id] : []))

  // A team short of five is predicted with its empty slots.
  const fielded = computed(() =>
    games.value.every((_, game) => SIDES.every((side) => heroIds({ game, side }).length > 0)),
  )

  // What the side fields in its other games.
  const elsewhere = (at: { game: number; side: TeamSide }) => {
    const teams = games.value.flatMap((_, game) =>
      game === at.game ? [] : [{ game, side: at.side }],
    )
    return {
      heroes: new Set(teams.flatMap(heroIds)),
      artifacts: new Set(teams.flatMap((team) => teamAt(team).artifact ?? [])),
    }
  }

  const rosterLevels = (side: TeamSide, id: number) =>
    upgradeLevels(side === 'a' && rosters.active ? rosters.active.heroes[id] : TOP_LEVELS)

  // Whether the hero would come in raised to Supreme+ with six stars.
  const unrecorded = (side: TeamSide, id: number): boolean =>
    isLeftOut(rosterLevels(side, id), PVP_RULES)

  const startLevels = (side: TeamSide, id: number): Omit<WwwSlotHero, 'id'> =>
    unrecorded(side, id) ? { paragon: 0, refinement: 0 } : rosterLevels(side, id)

  // The next empty slot after `from` on its team, then the first on its game's
  // other team, then in the games after it.
  const nextOpen = (from: WwwSlotAt): WwwSlotAt | null => {
    const count = games.value.length
    for (let step = 0; step < count; step++) {
      const game = (from.game + step) % count
      for (const side of [from.side, other(from.side)]) {
        const slots = teamAt({ game, side }).heroes
        const after = step === 0 && side === from.side ? from.slot : -1
        for (let k = 1; k <= slots.length; k++) {
          const slot = (after + k) % slots.length
          if (!slots[slot]) return { game, side, slot }
        }
      }
    }
    return null
  }

  // From before a game's first slot.
  const firstOpen = (game = 0): WwwSlotAt | null => nextOpen({ game, side: 'a', slot: -1 })

  const addGame = (): void => {
    if (games.value.length >= WWW_GAMES) return
    games.value.push(emptyGame())
    target.value ??= firstOpen(games.value.length - 1)
  }

  const removeGame = (index: number): void => {
    if (games.value.length <= 1) return
    games.value.splice(index, 1)
    const at = target.value
    target.value =
      at && at.game !== index
        ? { ...at, game: at.game > index ? at.game - 1 : at.game }
        : firstOpen()
  }

  // Makes `at` the slot to fill and returns whether it is open for a hero. A
  // hero there is taken off instead, which leaves its slot the one to fill.
  const selectSlot = (at: WwwSlotAt): boolean => {
    target.value = at
    const slots = teamAt(at).heroes
    if (!slots[at.slot]) return true
    slots[at.slot] = null
    return false
  }

  // Fills the target slot with the hero and returns whether it did: a hero
  // already on the target's team is taken off instead.
  const toggleHero = (id: number): boolean => {
    const at = target.value
    if (!at) return false
    const slots = teamAt(at).heroes
    const held = slots.findIndex((hero) => hero?.id === id)
    if (held >= 0) {
      slots[held] = null
      target.value = { ...at, slot: held }
      return false
    }
    slots[at.slot] = { id, ...startLevels(at.side, id) }
    target.value = nextOpen(at)
    return true
  }

  const setLevel = (at: WwwSlotAt, attr: WwwLevelAttr, level: number): void => {
    const hero = teamAt(at).heroes[at.slot]
    if (hero) hero[attr] = level
  }

  // Each hero takes the level as far as its paragon allows, as one pick would.
  const setTeamLevel = (side: TeamSide, attr: WwwLevelAttr, level: number): void => {
    for (const game of games.value) {
      for (const hero of game[side].heroes)
        if (hero) Object.assign(hero, withPick(hero, attr, level))
    }
  }

  const setArtifact = (at: { game: number; side: TeamSide }, id: number | null): void => {
    teamAt(at).artifact = id
  }

  const swapSides = (): void => {
    games.value = games.value.map((game) => ({ a: game.b, b: game.a }))
    if (target.value) target.value = { ...target.value, side: other(target.value.side) }
  }

  const clear = (): void => {
    games.value = games.value.map(emptyGame)
    target.value = { game: 0, side: 'a', slot: 0 }
  }

  // Replaces the games with a match's five, a null one with an empty game.
  const fill = (next: readonly (WwwGame | null)[]): void => {
    games.value = Array.from({ length: WWW_GAMES }, (_, i) => next[i] ?? emptyGame())
    target.value = firstOpen()
  }

  return {
    games,
    target: readonly(target),
    fielded,
    heroIds,
    unrecorded,
    elsewhere,
    addGame,
    removeGame,
    selectSlot,
    toggleHero,
    setLevel,
    setTeamLevel,
    setArtifact,
    swapSides,
    clear,
    fill,
  }
}
