/* A chosen set's boards as the page draws them, and why each unit stands where
 * it does (lib/placement). A board whose team was recorded on its map has two
 * formations, that game's and the engine's, and shows the one a comparison
 * picks: the recorded one where the rules score it about as high as the
 * engine's, or where its own win record makes up the difference. A formation
 * recorded only in events played without Spirit Marks has its phantimal, and
 * at most one hero, moved for the mark before it is scored; a board of an
 * earlier season recorded no phantimal, so the engine places the one its
 * heroes summon. The engine's formation is the team's heroes, the artifact the
 * set gives it and the phantimal they can summon, placed on the board's map
 * from their skills, reading no recorded placement. A file from another season
 * than Stargazer's is placed as slTeamData draws it, without its seasonal
 * artifacts and phantimals. A board of the Non-Seasonal format fields no
 * phantimal, so both its formations are the heroes' alone, compared the same
 * way. A side placed by hand on the Arena or Teams is explained where it
 * stands (Placement tips). */

import { isBaseHeroId } from '@/lib/characters/character'
import { inPhantimalBand, isPhantimalId } from '@/lib/characters/phantimal'
import type { MapLayout } from '@/lib/maps'
import { PlacementBoard } from '@/lib/placement/board'
import { asGoodAs, EPS, placeTeam, type PlacementResult } from '@/lib/placement/engine'
import { explainPlacement, type PlacementExplanation } from '@/lib/placement/explain'
import { PLACEMENT_LOOKUPS } from '@/lib/placement/lookups'
import { ruleUnit } from '@/lib/placement/reach'
import { PlacementScorer, type PlacementScore } from '@/lib/placement/score'
import type { PlacementData, PlacementTeam } from '@/lib/placement/types'
import { artifactSurvives, isRetiredSeason } from '@/lib/seasonal'
import type { SlData, SlUnit } from '../data/types'
import { summonedPhantimal } from './fit'
import type { SlBoard } from './setType'
import { strikesOf } from './strikes'
import { homeMap, recordedPlacement, recordedUnits } from './team'
import type { SlChoice, SlChoiceTeam } from './types'

// One board as drawn: every unit and its tile, as a recorded placement's c and
// s hold them together, and why each stands there.
export interface BoardFormation {
  units: SlUnit[]
  why: PlacementExplanation
}

// What the comparison weighed, in rule points: the recorded formation's score,
// the points its win record adds, and the engine's formation's score.
export interface FormationScores {
  played: number
  bonus: number
  engine: number
}

// A board's formations: the engine's, and the recorded game's where its team
// was recorded on its map, with the comparison's numbers and whether the
// recorded one is the board's.
export interface BoardDraw {
  played: BoardFormation | null
  engine: BoardFormation
  scores: FormationScores | null
  showsPlayed: boolean
}

// The formation a board shows: the comparison's, unless `engineOn` says which.
export const shownFormation = (draw: BoardDraw, engineOn?: boolean): BoardFormation =>
  (engineOn ?? !draw.showsPlayed) || !draw.played ? draw.engine : draw.played

export const boardTeam = (
  data: SlData,
  heroes: number[],
  artifact: number | null,
): PlacementTeam => ({
  heroes,
  phantimal: summonedPhantimal(data, heroes),
  artifact: artifact !== null && artifactSurvives(data.season, artifact) ? artifact : undefined,
})

// A map with no records is expected to draw the enemy heroes of the map the
// team was recorded on.
export const placementDataFor = (
  data: SlData,
  { layout, source }: SlBoard,
  choice: Pick<SlChoiceTeam, 'source' | 'team'>,
): PlacementData => {
  const from = source ?? homeMap(data, choice)
  return {
    ...data.placement,
    pickRates: { [layout.key]: data.maps[from]!.pickRates },
    strikes: strikesOf(data),
  }
}

// Units kept on their tiles, by unit id.
export const heldOn = (units: readonly SlUnit[]): Map<number, number> =>
  new Map(units.map(([hexId, unit]) => [unit, hexId]))

const unitsOf = ({ units, positions }: PlacementResult): SlUnit[] =>
  units.map((unit, i): SlUnit => [positions[i]!, unit])

// A team's board to score placements on: the score of a finished formation,
// its Spirit Marks read as they land, as the engine reads them to place the
// phantimal last; and how much of the phantimal's goals, its Spirit Marks', a
// placement meets as the search counts them, or with `settled` as they land,
// null when the team cannot meet them.
function boardScores(team: PlacementTeam, layout: MapLayout, placement: PlacementData) {
  const board = new PlacementBoard(team, layout, PLACEMENT_LOOKUPS)
  const scorer = new PlacementScorer(board, team, placement)
  return {
    score: (positions: number[]): PlacementScore => {
      board.place(positions)
      return scorer.score(true)
    },
    marks: (positions: number[], settled = false): number | null => {
      board.place(positions)
      const met = scorer
        .ownGoals(settled)
        .filter(
          ({ source, owner }) => source === 'unit' && ruleUnit(owner as number) === team.phantimal,
        )
        .map((goal) => goal.met)
      return met.some((m) => m !== null) ? met.reduce<number>((sum, m) => sum + (m ?? 0), 0) : null
    },
  }
}

/**
 * The recorded formation of a board as placed, null when the board has no
 * recorded formation of its team. One recorded only without Spirit Marks has
 * the phantimal moved, or the phantimal and one hero, where the mark lands
 * better so, every other unit kept on its recorded tile; of the tries that
 * land it best, the one moving the fewest units wins. A hero moves only for a
 * mark the search counts, so a try is judged before its phantimal was placed
 * last, and is dropped unless its marks also land better than the recorded
 * ones do; where no try wins, the phantimal alone still moves if its marks
 * then land on a hero they did not.
 */
function playedPlacement(
  data: SlData,
  choice: SlChoiceTeam,
  board: SlBoard,
  team: PlacementTeam,
  placement: PlacementData,
  marksAt: (positions: number[], settled?: boolean) => number | null,
): { placed: PlacementResult; units: SlUnit[] } | null {
  const units = choice.source === board.source ? recordedUnits(data, choice) : null
  if (!units) return null
  const { phantimal } = team
  const recorded =
    phantimal === undefined ? units.filter(([, unit]) => !inPhantimalBand(unit)) : units
  const held = heldOn(recorded)
  const place = (keep: ReadonlyMap<number, number>) =>
    placeTeam(team, board.layout, placement, PLACEMENT_LOOKUPS, { held: keep })
  const asRecorded = place(held)
  const asIs = {
    placed: asRecorded,
    units: asRecorded.units.every((unit) => held.has(unit)) ? recorded : unitsOf(asRecorded),
  }
  if (phantimal === undefined || !recordedPlacement(data, choice)!.a) return asIs

  const freeing = (...free: number[]) =>
    place(new Map([...held].filter(([unit]) => !free.includes(ruleUnit(unit)))))
  const alone = freeing(phantimal)
  const recordedMet = marksAt(asRecorded.positions)
  const lands = (placed: PlacementResult) => marksAt(placed.positions, true) ?? 0
  let best: { placed: PlacementResult; met: number; moved: number } | undefined
  if (recordedMet !== null) {
    for (const placed of [alone, ...team.heroes.map((hero) => freeing(phantimal, hero))]) {
      const met = marksAt(placed.searched)!
      if (met <= recordedMet + EPS || lands(placed) <= lands(asRecorded) + EPS) continue
      // A freed unit can land back on its recorded tile, so a try is ranked by
      // the units it moved, not the ones it freed.
      const moved = new Set(
        unitsOf(placed).flatMap(([hexId, unit]) =>
          held.has(unit) && held.get(unit) !== hexId ? [ruleUnit(unit)] : [],
        ),
      ).size
      const tie = best && Math.abs(met - best.met) <= EPS
      if (!best || met > best.met + EPS || (tie && moved < best.moved)) {
        best = { placed, met, moved }
      }
    }
  }
  if (best) return { placed: best.placed, units: unitsOf(best.placed) }
  return lands(alone) > lands(asRecorded) + EPS ? { placed: alone, units: unitsOf(alone) } : asIs
}

// A board's two formations and which it shows. The recorded one is the board's
// when its score is within the margin of the engine's, or when its share of
// the engine's score and its record's bonus together reach the whole. One that
// keeps fewer hard rules than the engine's is never the board's.
export function boardDraw(
  data: SlData,
  choice: SlChoiceTeam,
  board: SlBoard,
  nonSeasonal = false,
): BoardDraw {
  const seasonal = boardTeam(data, choice.heroes, choice.artifact)
  const team = nonSeasonal ? { ...seasonal, phantimal: undefined } : seasonal
  const placement = placementDataFor(data, board, choice)
  const explained = (placed: PlacementResult) =>
    explainPlacement(team, board.layout, placement, PLACEMENT_LOOKUPS, placed)
  const placed = placeTeam(team, board.layout, placement, PLACEMENT_LOOKUPS)
  const engine = { units: unitsOf(placed), why: explained(placed) }
  const scoresAt = boardScores(team, board.layout, placement)
  const played = playedPlacement(data, choice, board, team, placement, scoresAt.marks)
  if (!played) return { played: null, engine, scores: null, showsPlayed: false }

  const engineScore = scoresAt.score(placed.positions)
  const playedScore = scoresAt.score(played.placed.positions)
  const bonus = (recordedPlacement(data, choice)!.b ?? 0) * Math.max(0, engineScore.goals)
  const margin = placement.weights.margin ?? 0
  return {
    played: { units: played.units, why: explained(played.placed) },
    engine,
    scores: { played: playedScore.goals, bonus, engine: engineScore.goals },
    showsPlayed:
      asGoodAs(playedScore, engineScore, margin) ||
      asGoodAs({ ...playedScore, goals: playedScore.goals + bonus }, engineScore, 0),
  }
}

export const boardDraws = (
  data: SlData,
  set: SlChoice,
  boards: readonly SlBoard[],
  nonSeasonal = false,
): BoardDraw[] =>
  set.teams.map((choice, index) => boardDraw(data, choice, boards[index]!, nonSeasonal))

/**
 * Why each unit of a side stands where it does, measured against where it
 * stands; null for a side the engine would place otherwise, such as one with a
 * synergy hero or a unit its skills would not spawn.
 */
export function sideExplanation(
  data: SlData,
  layout: MapLayout,
  units: readonly SlUnit[],
  artifact: number | null,
): PlacementExplanation | null {
  const ids = units.map(([, unit]) => unit)
  const team = {
    ...boardTeam(data, ids.filter(isBaseHeroId), artifact),
    phantimal: isRetiredSeason(data.season) ? undefined : ids.find(isPhantimalId),
  }
  let board: PlacementBoard
  try {
    board = new PlacementBoard(team, layout, PLACEMENT_LOOKUPS)
  } catch {
    return null
  }
  const held = heldOn(units)
  if (board.units.length !== units.length || board.units.some((unit) => !held.has(unit))) {
    return null
  }
  const positions = board.units.map((unit) => held.get(unit)!)
  return explainPlacement(
    team,
    layout,
    { ...data.placement, pickRates: {}, strikes: strikesOf(data) },
    PLACEMENT_LOOKUPS,
    { positions },
  )
}
