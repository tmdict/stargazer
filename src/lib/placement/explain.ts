/* Why a placement puts each unit where it stands, as the scorer values it.
 * Units are named by id and effects by the data file their rule sits in, so the
 * page words each reason in its own language. */

import { inPhantimalBand } from '../characters/phantimal'
import type { MapLayout } from '../maps'
import type { HalfGoal } from '../types/rule'
import { PlacementBoard } from './board'
import { asGoodAs, beats, compare, EPS } from './engine'
import { effectName, effectVerb } from './goals'
import { cardUnit, ruleUnit } from './reach'
import { PlacementScorer, type OwnGoalCheck, type PlacementScore } from './score'
import type { PlacementData, PlacementLookups, PlacementTeam } from './types'

// One of the team's effects: the name its words go by (effectName), and the
// unit giving it, the charm's holder for a charm and none for the artifact. A
// phantimal's Spirit Mark is given by the body it is read from.
export interface PlacedEffect {
  source: OwnGoalCheck['source']
  file: string
  giver?: number
}

type Standing = 'buff' | 'front' | 'back' | `${HalfGoal}-half`

// `to`: the units a given effect goes to.
export type PlacementReason =
  | { verb: 'gives' | 'reaches' | 'receives'; effect: PlacedEffect; to: number[] }
  | { verb: 'stands'; place: Standing }

export interface UnitPlacement {
  unit: number
  tile: number
  reasons: PlacementReason[]
  // The free tiles the engine would pick for the unit moved alone, as good as
  // where it stands or better.
  alsoFine: number[]
  better: number[]
}

export interface PlacementExplanation {
  // In the board's units' order.
  units: UnitPlacement[]
  artifact: PlacementReason[]
}

/**
 * The reasons for each unit's tile in a placement, and for the artifact's
 * effects. A unit's other tiles are measured against `best`, the best score
 * placeTeam found, or the placement's own where none is given. The phantimal
 * is explained as the engine places it, last: its Spirit Marks are read as
 * they land, its other tiles are measured so, and no hero is offered a tile
 * that would take a landed Mark off a hero.
 */
export function explainPlacement(
  team: PlacementTeam,
  layout: MapLayout,
  data: PlacementData,
  lookups: PlacementLookups,
  { positions, best }: { positions: number[]; best?: PlacementScore },
): PlacementExplanation {
  const board = new PlacementBoard(team, layout, lookups)
  // The enemy units' rules only choose among placements as good, so no tile is
  // taken for them.
  const scorer = new PlacementScorer(board, team, { ...data, pickRates: {} })
  const margin = data.weights.margin ?? 0
  board.place(positions)
  const own = scorer.score()
  const settled = scorer.score(true)
  // Placing the phantimal last can give up points the search counted for a
  // Mark it did not, leaving the placement below `best`; its units are then
  // measured against where they stand.
  const base = best && asGoodAs(own, best, margin) ? best : own
  const settledBase = compare(base, settled) < 0 ? base : settled
  const hasPhantimal = board.units.some(inPhantimalBand)

  const goals = scorer.ownGoals(true)
  // The body a rule is read from: the unit's other body for a rule that says
  // so, else the unit itself.
  const bodyOf = ({ holder, rule }: OwnGoalCheck): number | undefined =>
    rule.from === 'companion'
      ? board.units.find((unit) => unit !== holder && ruleUnit(unit) === holder)
      : holder
  const effects = goals.map((goal): PlacedEffect => {
    const file =
      typeof goal.owner === 'string' ? goal.owner : (lookups.nameOf(goal.owner) ?? `${goal.owner}`)
    const marks = goal.holder !== undefined && inPhantimalBand(goal.holder)
    return {
      source: goal.source,
      file: effectName(file, goal.rule),
      giver: marks ? bodyOf(goal) : goal.holder,
    }
  })
  const leans = new Map(team.heroes.map((hero) => [hero, scorer.leanOf(hero)]))
  const onBuff = new Set(board.units.filter((unit) => scorer.onBuffTile(unit)))
  const isOwn = (k: number, owner: number) =>
    goals[k]!.source !== 'artifact' && ruleUnit(goals[k]!.holder!) === owner
  // A hero's bodies share its effects on their cards. A phantimal's bodies
  // give a Spirit Mark each, so each one's card holds its own.
  const givenBy = (k: number, unit: number) =>
    inPhantimalBand(unit) ? bodyOf(goals[k]!) === unit : isOwn(k, ruleUnit(unit))

  // A unit's other tiles are those the engine itself would pick for it moved
  // alone, in the order it picks a placement by: goals within the margin of the
  // best, then the highest total, its lean included.
  const used = new Set(positions)
  const free = board.tiles.filter((hexId) => !used.has(hexId))
  const movesFor = board.units.map((unit, index) => {
    const last = inPhantimalBand(unit)
    const against = last ? settledBase : base
    const options = free.flatMap((hexId) => {
      const next = [...positions]
      next[index] = hexId
      board.place(next)
      const score = scorer.score(last)
      const keepsMarks = last || !hasPhantimal || asGoodAs(scorer.score(true), settled, margin)
      return keepsMarks ? [{ hexId, score }] : []
    })
    const scores = [last ? settled : own, ...options.map(({ score }) => score)]
    const top = scores.reduce((best, score) => (compare(score, best) < 0 ? score : best))
    const total = Math.max(
      ...scores.filter((score) => asGoodAs(score, top, margin)).map((score) => score.total),
    )
    const picks = options.filter(
      ({ score }) => asGoodAs(score, top, margin) && score.total >= total - EPS,
    )
    return {
      better: picks.filter(({ score }) => beats(score, against, margin)).map(({ hexId }) => hexId),
      alsoFine: picks
        .filter(({ score }) => !beats(score, against, margin) && asGoodAs(score, against, margin))
        .map(({ hexId }) => hexId),
    }
  })
  board.place(positions)
  // A front or back line is true of the team: no hero or other body, the
  // phantimal left out, stands on a row ahead of the hero (behind, for the
  // back), nor nearer the enemy walking round the walls, as its lean is scored.
  const bodies = board.units.filter((unit) => !inPhantimalBand(unit))
  const measures = [
    (unit: number) => board.grid.getHexById(board.tileOf(unit)).getDiagonal(),
    (unit: number) => scorer.depth.get(board.tileOf(unit))!,
  ]
  const onEdge = (unit: number, lean: 'front' | 'back'): boolean =>
    measures.every((at) => {
      const all = bodies.map(at)
      return at(unit) === (lean === 'front' ? Math.max(...all) : Math.min(...all))
    })

  const units = board.units.map((unit, index): UnitPlacement => {
    const owner = ruleUnit(unit)
    const reasons: PlacementReason[] = []
    // A hard rule kept on a hero its goal does not count is a reason as well.
    goals.forEach(({ rule, met, kept, on, to }, k) => {
      const verb = effectVerb(rule.goal)
      if (!(met || kept) || !verb || !givenBy(k, unit)) return
      if (verb === 'reaches') reasons.push({ verb, effect: effects[k]!, to: [] })
      else if (on.length) reasons.push({ verb, effect: effects[k]!, to })
    })
    goals.forEach(({ met, kept, on }, k) => {
      if ((met || kept) && on.includes(cardUnit(unit)) && !isOwn(k, owner))
        reasons.push({ verb: 'receives', effect: effects[k]!, to: [] })
    })
    if (onBuff.has(unit)) reasons.push({ verb: 'stands', place: 'buff' })
    const lean = leans.get(unit)
    const atEdge = lean !== undefined && onEdge(unit, lean)
    if (atEdge) reasons.push({ verb: 'stands', place: lean })
    // A line saying the unit stands at the back says more than the back half,
    // and the same at the front.
    for (const half of ['back', 'front'] as const) {
      const inHalf = goals.some(
        ({ rule, met, holder }) => rule.goal === half && met && holder === unit,
      )
      if (inHalf && !(atEdge && lean === half)) {
        reasons.push({ verb: 'stands', place: `${half}-half` })
      }
    }
    return { unit, tile: positions[index]!, reasons, ...movesFor[index]! }
  })

  const artifact = goals.flatMap(({ source, rule, met, on, to }, k): PlacementReason[] =>
    source === 'artifact' && met && on.length && effectVerb(rule.goal) === 'gives'
      ? [{ verb: 'gives', effect: effects[k]!, to }]
      : [],
  )
  return { units, artifact }
}

// A unit with nothing to explain and no other tile to point at has no card.
export const hasCard = ({ reasons, alsoFine, better }: UnitPlacement): boolean =>
  reasons.length > 0 || alsoFine.length > 0 || better.length > 0

/**
 * The tiles a card rings: those of its unit, with its companions, and of the
 * units its reasons name, and whether it is the artifact's own card (no unit)
 * or names the artifact. A phantimal's body is ringed alone, as its card is
 * its own.
 */
export function cardRings(
  why: PlacementExplanation,
  reasons: readonly PlacementReason[],
  unit?: number,
): { own: Set<number>; named: Set<number>; artifact?: 'own' | 'named' } {
  const named = new Set<number>()
  let artifact = false
  for (const reason of reasons) {
    if (reason.verb === 'stands') continue
    for (const to of reason.to) named.add(to)
    if (reason.verb === 'receives') {
      if (reason.effect.giver === undefined) artifact = true
      else named.add(reason.effect.giver)
    }
  }
  const tilesOf = (units: Set<number>) =>
    new Set(
      why.units
        .filter((entry) => units.has(entry.unit) || units.has(cardUnit(entry.unit)))
        .map(({ tile }) => tile),
    )
  const own = unit === undefined ? undefined : cardUnit(unit)
  return {
    own: tilesOf(new Set(own === undefined ? [] : [own])),
    named: tilesOf(named),
    artifact: own === undefined ? 'own' : artifact ? 'named' : undefined,
  }
}
