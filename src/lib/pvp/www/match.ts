/* Who Would Win?'s games: each a team on each side with its heroes' levels
 * and its artifact, and a match's result from its games' chances, each game
 * won or lost on its own as the generator takes its boards. */

import { oddsInto, winsNeeded } from '../model/odds'
import type { Pair } from './panel'

export const WWW_GAMES = 5

export interface WwwSlotHero {
  id: number
  paragon: number
  refinement: number
}

export interface WwwTeamState {
  heroes: (WwwSlotHero | null)[]
  artifact: number | null
}

export type WwwGame = Pair<WwwTeamState>

export type WwwLevelAttr = 'paragon' | 'refinement'

// Each team's chance to win the match, more than half of its games, from A's
// chance in each, and the chance of a draw, which an even number of games has.
export function matchChances(chances: readonly number[]): Pair<number> & { draw: number } {
  const games = chances.length
  const wins = oddsInto(chances, new Float64Array(games + 1))
  const sum = (from: number, to: number): number =>
    wins.slice(from, to).reduce((total, p) => total + p, 0)
  return {
    a: sum(winsNeeded(games), games + 1),
    b: sum(0, games + 1 - winsNeeded(games)),
    draw: games % 2 ? 0 : wins[games / 2]!,
  }
}
