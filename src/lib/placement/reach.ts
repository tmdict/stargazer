import { getOpposingTeam, toBaseHeroId } from '../characters/character'
import { inPhantimalBand, phantimalOwnerId } from '../characters/phantimal'
import type { Grid } from '../grid'
import type { Hex } from '../hex'
import { artifactTargetArrows } from '../skills/artifact'
import type { SkillContext, SkillManager } from '../skills/skill'
import { getSymmetricalHexId } from '../skills/utils/symmetry'
import { findUnitBehind, findUnitInFront } from '../skills/utils/targeting'
import type { Rule } from '../types/rule'
import { getTeamFromTileState } from '../types/state'
import type { Team } from '../types/team'

// Where an effect acts as the board stands: the tiles it lands on, a target
// and its arrows, and the tiles it marks.
export interface Reach {
  landed: number[]
  marked: number[]
}

// The unit a rule counts: a companion as its hero, a phantimal's companion as
// its phantimal.
export const ruleUnit = (unitId: number): number =>
  inPhantimalBand(unitId) ? phantimalOwnerId(unitId) : toBaseHeroId(unitId)

// The unit a card is for and a goal counts a body as: a companion as its hero,
// each body of a phantimal as itself, since it lands its own Mark and takes
// its own place in a goal.
export const cardUnit = (unitId: number): number =>
  inPhantimalBand(unitId) ? unitId : toBaseHeroId(unitId)

// `bodies` narrows the marked tiles to those the skill marks for these bodies
// of the unit, where it marks for each apart.
export function skillReach(
  manager: SkillManager,
  unit: number,
  team: Team,
  bodies?: readonly number[],
): Reach {
  const target = manager.getSkillTarget(unit, team)
  const landed = target?.metadata?.arrows?.map((arrow) => arrow.toHexId) ?? []
  if (target?.targetHexId != null) landed.push(target.targetHexId)
  return { landed, marked: manager.getMarkedTiles(unit, team, bodies) }
}

// The hexes within `distance` of `center`, ring by ring outward, its own left out.
function hexesAround(center: Hex, distance: number): Hex[] {
  const seen = new Set([`${center.q},${center.r}`])
  const found: Hex[] = []
  let ring = [center]
  for (let step = 0; step < distance; step++) {
    ring = ring
      .flatMap((hex) => hex.getNeighbors())
      .filter((hex) => {
        const key = `${hex.q},${hex.r}`
        if (seen.has(key)) return false
        seen.add(key)
        return true
      })
    found.push(...ring)
  }
  return found
}

// The holder's own side's tiles next to it, each with the tile mirroring it: the
// pairs a swap skill takes, a unit of its own side with the unit across.
function mirroredAround({ grid, hexId, team }: SkillContext): [own: number, mirror: number][] {
  return grid
    .getHexById(hexId)
    .getNeighbors()
    .flatMap((hex): [number, number][] => {
      const next = grid.getTileOrUndefined(hex)
      if (!next || getTeamFromTileState(next.state) !== team) return []
      const mirror = getSymmetricalHexId(grid, next.hex.getId())
      return mirror === undefined ? [] : [[next.hex.getId(), mirror]]
    })
}

export function tileReach(
  holder: SkillContext,
  { tile, distance = 1 }: Pick<Rule, 'tile' | 'distance'>,
): Reach {
  const { grid, hexId } = holder
  if (tile === 'around') {
    return {
      landed: [],
      marked: hexesAround(grid.getHexById(hexId), distance).flatMap(
        (hex) => grid.getTileOrUndefined(hex)?.hex.getId() ?? [],
      ),
    }
  }
  if (tile === 'mirror-around') {
    return { landed: [], marked: mirroredAround(holder).map(([, mirror]) => mirror) }
  }
  if (tile === 'around-mirrored') {
    const other = getOpposingTeam(holder.team)
    return {
      landed: [],
      marked: mirroredAround(holder)
        .filter(([, mirror]) => getTeamFromTileState(grid.getTileById(mirror).state) === other)
        .map(([own]) => own),
    }
  }
  if (tile === 'row') {
    const row = grid.getHexById(hexId).getDiagonal()
    return {
      landed: [],
      marked: grid
        .getAllTiles()
        .filter(({ hex }) => hex.getDiagonal() === row && hex.getId() !== hexId)
        .map(({ hex }) => hex.getId()),
    }
  }
  const found = (tile === 'behind' ? findUnitBehind : findUnitInFront)(holder)?.targetHexId
  return { landed: found == null ? [] : [found], marked: [] }
}

export function artifactReach(grid: Grid, manager: SkillManager, team: Team, name: string): Reach {
  return {
    landed: artifactTargetArrows(grid, team, name, manager)
      .filter((arrow) => !arrow.passedOver)
      .map((arrow) => arrow.toHex.getId()),
    marked: [],
  }
}
