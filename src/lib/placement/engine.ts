import { inPhantimalBand } from '../characters/phantimal'
import type { MapLayout } from '../maps'
import { PlacementBoard } from './board'
import { PlacementScorer, type PlacementScore } from './score'
import type { PlacementData, PlacementLookups, PlacementTeam } from './types'

// Scores closer than this are equal, so sums of the same weights in another
// order compare equal.
export const EPS = 1e-9
// The local search climbs from this many placements drawn at random. A goal
// that three units must move together to meet, such as two heroes of one
// faction between the twins, is reached only from a start near it, and 16
// starts miss it for about one Season 8 team in ten that could meet it.
const STARTS = 32
// A search whose best placement breaks a hard rule, or leaves one short of its
// whole goal on a team that can meet it, climbs from this many starts more,
// stopping at the first placement that does neither.
const MORE_STARTS = 96
const EQUAL_CAP = 1000

interface PlacementOptions {
  // Score every placement instead of searching from a few.
  full?: boolean
  // Units kept on these tiles, by unit id: only the team's other units move. A
  // unit not in the team leaves its tile free.
  held?: ReadonlyMap<number, number>
}

export interface PlacementResult {
  // The team's units, heroes first, and the tile each stands on: the search's
  // pick with the phantimal then placed last (phantimalLast).
  units: number[]
  positions: number[]
  // The search's own pick.
  searched: number[]
  // The best score the search found, which its pick is within the margin of.
  best: PlacementScore
  // Placements with goals within the margin of the best, and whether the count
  // reached them all rather than stopping at its cap.
  equallyGood: number
  complete: boolean
  // For each hero, in the team's order, the tiles it stands on among them.
  kept: number[][]
}

// Positive when `a` keeps more hard rules than `b`, or as many with more of
// them met in full.
const hardAhead = (a: PlacementScore, b: PlacementScore): number =>
  a.kept - b.kept || a.whole - b.whole

// Negative when `a` is the better score: the hard rules first, then higher
// goals, then a higher total.
export function compare(a: PlacementScore, b: PlacementScore): number {
  const hard = hardAhead(a, b)
  if (hard) return -hard
  if (Math.abs(a.goals - b.goals) > EPS) return b.goals - a.goals
  if (Math.abs(a.total - b.total) > EPS) return b.total - a.total
  return 0
}

export const asGoodAs = (score: PlacementScore, best: PlacementScore, margin: number): boolean => {
  const hard = hardAhead(score, best)
  return hard ? hard > 0 : score.goals >= best.goals - margin - EPS
}

export const beats = (score: PlacementScore, base: PlacementScore, margin: number): boolean => {
  const hard = hardAhead(score, base)
  return hard ? hard > 0 : score.goals > base.goals + margin + EPS
}

// A generator of numbers in [0, 1) seeded from a string, so one team on one map
// always searches from the same starts.
function seeded(text: string): () => number {
  let seed = 2166136261
  for (let i = 0; i < text.length; i++) seed = Math.imul(seed ^ text.charCodeAt(i), 16777619)
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), seed | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const keyOf = (positions: readonly number[]): string => positions.join(',')
const positionsOf = (key: string): number[] => key.split(',').map(Number)

class Search {
  readonly scores = new Map<string, PlacementScore>()
  // The best placement scored, the first scored on a tie.
  private top: [string, PlacementScore] | undefined

  constructor(
    private readonly board: PlacementBoard,
    private readonly scorer: PlacementScorer,
    // The indices of the units a step may move.
    private readonly movable: readonly number[],
  ) {}

  evaluate(positions: readonly number[]): PlacementScore {
    const key = keyOf(positions)
    let score = this.scores.get(key)
    if (!score) {
      this.board.place(positions)
      score = this.scorer.score()
      this.scores.set(key, score)
      if (!this.top || compare(score, this.top[1]) < 0) this.top = [key, score]
    }
    return score
  }

  // Every placement one step away: a unit moved to a free tile, or two units
  // trading tiles.
  *neighbours(positions: readonly number[]): Generator<number[]> {
    const used = new Set(positions)
    const free = this.board.tiles.filter((hexId) => !used.has(hexId))
    const movable = this.movable
    for (let p = 0; p < movable.length; p++) {
      const i = movable[p]!
      for (const hexId of free) {
        const next = [...positions]
        next[i] = hexId
        yield next
      }
      for (let q = p + 1; q < movable.length; q++) {
        const j = movable[q]!
        const next = [...positions]
        next[i] = positions[j]!
        next[j] = positions[i]!
        yield next
      }
    }
  }

  // Every placement where two units move together, each to a free tile or to
  // the other's tile.
  *pairs(positions: readonly number[]): Generator<number[]> {
    const used = new Set(positions)
    const free = this.board.tiles.filter((hexId) => !used.has(hexId))
    const movable = this.movable
    for (let p = 0; p < movable.length; p++) {
      const i = movable[p]!
      for (let q = p + 1; q < movable.length; q++) {
        const j = movable[q]!
        const options = [...free, positions[i]!, positions[j]!]
        for (const a of options) {
          for (const b of options) {
            if (a === b) continue
            const next = [...positions]
            next[i] = a
            next[j] = b
            yield next
          }
        }
      }
    }
  }

  // Takes the best step until none improves, then the best move of two units
  // together, since some goals need two units to move at once.
  climb(start: number[]): void {
    let current = start
    let score = this.evaluate(current)
    for (;;) {
      let step: number[] | undefined
      for (const next of this.neighbours(current)) {
        const nextScore = this.evaluate(next)
        if (compare(nextScore, score) < 0) {
          step = next
          score = nextScore
        }
      }
      if (!step) {
        for (const next of this.pairs(current)) {
          const nextScore = this.evaluate(next)
          if (compare(nextScore, score) < 0) {
            step = next
            score = nextScore
          }
        }
      }
      if (!step) return
      current = step
    }
  }

  bestKey(): string {
    return this.top![0]
  }

  best(): PlacementScore {
    return this.top![1]
  }

  // The placements within the margin of the best: those already scored, and
  // with `spread` those found step by step from them. A better placement found
  // on the way becomes the best and the spread starts again from it.
  equallyGood(margin: number, spread: boolean): { keys: string[]; complete: boolean } {
    for (;;) {
      const best = this.best()
      const within = (score: PlacementScore) => asGoodAs(score, best, margin)
      const found = new Set(
        [...this.scores].filter(([, score]) => within(score)).map(([key]) => key),
      )
      if (!spread) return { keys: [...found], complete: true }
      const queue = [...found]
      let complete = true
      for (let next = 0; next < queue.length; next++) {
        if (found.size >= EQUAL_CAP) {
          complete = false
          break
        }
        for (const positions of this.neighbours(positionsOf(queue[next]!))) {
          const key = keyOf(positions)
          if (found.has(key) || !within(this.evaluate(positions))) continue
          found.add(key)
          queue.push(key)
        }
      }
      if (compare(this.best(), best) === 0) return { keys: [...found], complete }
    }
  }
}

function* everyPlacement(tiles: number[], count: number): Generator<number[]> {
  const positions: number[] = []
  const used = new Set<number>()
  function* fill(): Generator<number[]> {
    if (positions.length === count) {
      yield [...positions]
      return
    }
    for (const hexId of tiles) {
      if (used.has(hexId)) continue
      used.add(hexId)
      positions.push(hexId)
      yield* fill()
      positions.pop()
      used.delete(hexId)
    }
  }
  yield* fill()
}

function searched(
  team: PlacementTeam,
  layout: MapLayout,
  data: PlacementData,
  lookups: PlacementLookups,
  options: PlacementOptions,
  enough?: number,
): { board: PlacementBoard; scorer: PlacementScorer; search: Search } {
  const board = new PlacementBoard(team, layout, lookups)
  const scorer = new PlacementScorer(board, team, data)
  const held = board.units.map((unit) => options.held?.get(unit))
  const movable = held.flatMap((hexId, i) => (hexId === undefined ? [i] : []))
  const open = board.tiles.filter((hexId) => !held.includes(hexId))
  // A placement with the moving units on `tiles`, in order.
  const fill = (tiles: readonly number[]): number[] => {
    let next = 0
    return held.map((hexId) => hexId ?? tiles[next++]!)
  }
  const search = new Search(board, scorer, movable)
  if (options.full) {
    for (const tiles of everyPlacement(open, movable.length)) search.evaluate(fill(tiles))
  } else {
    const random = seeded(`${layout.key}|${board.units.join(',')}|${team.artifact ?? ''}`)
    const short = (): boolean => {
      const { kept, whole } = search.best()
      return kept < scorer.hardRules || whole < scorer.wholeRules
    }
    for (let start = 0; start < STARTS + MORE_STARTS; start++) {
      if (start >= STARTS && !short()) break
      const tiles = [...open]
      for (let i = tiles.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1))
        ;[tiles[i], tiles[j]] = [tiles[j]!, tiles[i]!]
      }
      search.climb(fill(tiles))
      if (enough !== undefined && !short()) {
        board.place(positionsOf(search.bestKey()))
        if (scorer.effectPoints() >= enough - EPS) break
      }
    }
  }
  return { board, scorer, search }
}

// Of these placements, the one with the highest total, the enemy units' rules
// counted, then the lowest tiles in the units' order. The enemy units' rules
// are read only here, since each is tried on every enemy tile and a team's own
// goals come first. They add at most their ceiling, so once a placement's own
// total falls that far below the best so far, it and every lower one are
// passed by, and a placement's rules stop being read once the rest cannot lift
// it to the best.
function pickOf(
  board: PlacementBoard,
  scorer: PlacementScorer,
  placements: { positions: number[]; total: number }[],
): number[] {
  const byTiles = (a: number[], b: number[]) => {
    const i = a.findIndex((hexId, k) => hexId !== b[k])
    return i < 0 ? 0 : a[i]! - b[i]!
  }
  const ceiling = scorer.threatCeiling
  let pick: { positions: number[]; total: number } | undefined
  for (const { positions, total: own } of [...placements].sort((a, b) => b.total - a.total)) {
    if (pick && own + ceiling < pick.total - EPS) break
    board.place(positions)
    const threats = scorer.threatsReaching(pick ? pick.total - EPS - own : -Infinity)
    if (threats === null) continue
    const total = own + threats
    if (
      !pick ||
      (Math.abs(total - pick.total) > EPS
        ? total > pick.total
        : byTiles(positions, pick.positions) < 0)
    ) {
      pick = { positions, total }
    }
  }
  return pick!.positions
}

// The phantimal's bodies that may move tried on every open tile, the heroes
// kept where `positions` has them, each try scored with the Spirit Marks read
// as they land, and the best score among the tries and `positions` itself.
function phantimalTries(
  board: PlacementBoard,
  scorer: PlacementScorer,
  positions: readonly number[],
  bodies: readonly number[],
): {
  tried: { positions: number[]; score: PlacementScore }[]
  start: PlacementScore
  top: PlacementScore
} {
  const scoreAt = (next: readonly number[]): PlacementScore => {
    board.place(next)
    return scorer.score(true)
  }
  const start = scoreAt(positions)
  const taken = new Set(positions.filter((_, i) => !bodies.includes(i)))
  const open = board.tiles.filter((hexId) => !taken.has(hexId))
  const tried = [...everyPlacement(open, bodies.length)].map((tiles) => {
    const next = [...positions]
    bodies.forEach((i, k) => (next[i] = tiles[k]!))
    return { positions: next, score: scoreAt(next) }
  })
  const top = tried.reduce((best, { score }) => (compare(score, best) < 0 ? score : best), start)
  return { tried, start, top }
}

// The pick among the placements the search finds equally good. The search
// cannot tell apart two of them that differ only in whether a Spirit Mark has
// a hero to land on: it counts a Mark only on the hero its list ranks first,
// standing where it leans. So the pick is made among those whose Marks land
// best once the phantimal is placed last. A hero's lean still comes before a
// Mark: a placement is left out when it stands a hero off its side that the
// pick made without the Marks keeps on it.
function pickLanding(
  board: PlacementBoard,
  scorer: PlacementScorer,
  keys: string[],
  scores: ReadonlyMap<string, PlacementScore>,
  bodies: readonly number[],
  margin: number,
): number[] {
  const placed = (among: string[]) =>
    among.map((key) => ({ positions: positionsOf(key), total: scores.get(key)!.total }))
  const first = pickOf(board, scorer, placed(keys))
  if (!bodies.length || keys.length < 2) return first

  const offSide = (positions: readonly number[]): number[] => {
    board.place(positions)
    return scorer.offSide()
  }
  const allowed = new Set(offSide(first))
  const heroesOf = (key: string): string =>
    positionsOf(key)
      .filter((_, i) => !bodies.includes(i))
      .join(',')
  const landed = new Map<string, PlacementScore | null>()
  for (const key of keys) {
    const heroes = heroesOf(key)
    if (landed.has(heroes)) continue
    const positions = positionsOf(key)
    landed.set(
      heroes,
      offSide(positions).every((unit) => allowed.has(unit))
        ? phantimalTries(board, scorer, positions, bodies).top
        : null,
    )
  }
  const top = [...landed.values()].reduce((best, score) =>
    score && (!best || compare(score, best) < 0) ? score : best,
  )!
  const best = keys.filter((key) => {
    const score = landed.get(heroesOf(key))
    return score && asGoodAs(score, top, margin)
  })
  return best.includes(keyOf(first)) ? first : pickOf(board, scorer, placed(best))
}

// The phantimal placed last. The search counts a Spirit Mark only on a hero
// standing where it leans, so that no hero leaves its side for one, which
// also leaves a Mark the phantimal could land on a hero where it stands worth
// nothing. So with the heroes placed, the bodies of the phantimal that may
// move are tried on every open tile with the Marks read as they land, and
// they move only where that earns more than the margin.
function phantimalLast(
  board: PlacementBoard,
  scorer: PlacementScorer,
  positions: number[],
  bodies: readonly number[],
  margin: number,
): number[] {
  if (!bodies.length) return positions
  const { tried, start, top } = phantimalTries(board, scorer, positions, bodies)
  if (!beats(top, start, margin)) return positions
  return pickOf(
    board,
    scorer,
    tried
      .filter(({ score }) => asGoodAs(score, top, margin))
      .map(({ positions, score }) => ({ positions, total: score.total })),
  )
}

/**
 * Places a team on a map's ally tiles: scores placements by the rules of its
 * units, its artifact and its charms, the map's buff tile and where its heroes
 * lean, and the rules of the enemy units it could face there, and returns the
 * best, with how many were about as good and which tiles each hero kept among
 * them. A placement that keeps more of the team's hard rules is the better one
 * whatever the rest scores. Among the placements about as good, the pick is
 * one that leaves the phantimal's Spirit Marks a hero to land on without a
 * hero leaving the side it leans to, and the phantimal is then placed again
 * where they land best on the heroes as they stand. A rebuild gives the same
 * placement.
 */
export function placeTeam(
  team: PlacementTeam,
  layout: MapLayout,
  data: PlacementData,
  lookups: PlacementLookups,
  options: PlacementOptions = {},
): PlacementResult {
  const { board, scorer, search } = searched(team, layout, data, lookups, options)
  const margin = data.weights.margin ?? 0
  const { keys, complete } = search.equallyGood(margin, !options.full)

  const bodies = board.units.flatMap((unit, i) =>
    inPhantimalBand(unit) && !options.held?.has(unit) ? [i] : [],
  )
  const picked = pickLanding(board, scorer, keys, search.scores, bodies, margin)
  const positions = phantimalLast(board, scorer, picked, bodies, margin)
  const kept = team.heroes.map((_, i) =>
    [...new Set(keys.map((key) => positionsOf(key)[i]!))].sort((a, b) => a - b),
  )
  return {
    units: board.units,
    positions,
    searched: picked,
    best: search.best(),
    equallyGood: keys.length,
    complete,
    kept,
  }
}

/**
 * The points a team's own goals earn in the best placement the search finds on
 * a map, the buff tile's left out, and whether that placement keeps every hard
 * rule of the team. With `enough`, the search stops once its best placement
 * earns that many and breaks no hard rule.
 */
export function effectPoints(
  team: PlacementTeam,
  layout: MapLayout,
  data: PlacementData,
  lookups: PlacementLookups,
  enough?: number,
): { points: number; keeps: boolean } {
  const { board, scorer, search } = searched(team, layout, data, lookups, {}, enough)
  board.place(positionsOf(search.bestKey()))
  return { points: scorer.effectPoints(), keeps: search.best().kept === scorer.hardRules }
}
