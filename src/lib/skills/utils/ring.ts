import { getOpposingTeam } from '../../characters/character'
import type { Grid } from '../../grid'
import { Team } from '../../types/team'
import type { SkillContext, SkillTargetInfo } from '../skill'
import { getSymmetricalHexId } from './symmetry'
import { calculateDistances, getCandidates, getTeamTargetCandidates } from './targeting'

/**
 * Ring expansion scans
 */

// One end of the scanned team's front-to-back axis. A row scan uses it twice and
// independently: which diagonal rows to reach first, and which unit within a
// shared row to take first. For the ally team FRONTMOST is the higher diagonal /
// higher hex id; the enemy team is flipped 180°.
export enum ScanDirection {
  FRONTMOST,
  REARMOST,
}

/**
 * Searches outward from a given tile (usually a symmetrical tile), ring by ring,
 * until finding the first target. Both teams walk a ring clockwise: an ally
 * caster from its top-right tile, an enemy caster, turned 180 degrees, from its
 * bottom-left tile.
 */
export function spiralSearchFromTile(
  grid: Grid,
  centerHexId: number,
  targetTeam: Team,
  casterTeam: Team,
): SkillTargetInfo | null {
  const centerHex = grid.getHexById(centerHexId)
  const candidates = new Map(
    getTeamTargetCandidates(grid, targetTeam).map((c) => [c.hexId, c.characterId]),
  )
  const maxDistance = Math.max(
    0,
    ...[...candidates.keys()].map((hexId) => centerHex.distance(grid.getHexById(hexId))),
  )
  const startDirection = casterTeam === Team.ALLY ? 0 : 3

  for (let distance = 1; distance <= maxDistance; distance++) {
    let hex = centerHex
    for (let step = 0; step < distance; step++) hex = hex.neighbor(startDirection)

    // From the ring's corner in direction d, its next side runs in direction d + 2.
    for (let side = 0; side < 6; side++) {
      for (let step = 0; step < distance; step++) {
        const targetHexId = grid.getTileOrUndefined(hex)?.hex.getId()
        const targetCharacterId = targetHexId && candidates.get(targetHexId)
        if (targetHexId && targetCharacterId) return { targetHexId, targetCharacterId }
        hex = hex.neighbor((startDirection + side + 2) % 6)
      }
    }
  }

  return null
}

/**
 * Search for characters on `targetTeam` in the same diagonal row as the caster.
 * Prioritizes by closest distance, then a target-relative tie-break (the frame
 * rowScan and distance.ts use): the searched team's frontmost unit wins, higher
 * hex ID for ally, lower for enemy. `filter` keeps only the candidates whose
 * characterId passes it, as in RowScanOptions.
 */
export function searchByRow(
  context: SkillContext,
  targetTeam: Team,
  filter?: (characterId: number) => boolean,
): SkillTargetInfo | null {
  const { grid, hexId, characterId } = context

  const candidates = getCandidates(grid, targetTeam, characterId).filter(
    (c) => !filter || filter(c.characterId),
  )
  if (candidates.length === 0) return null

  // Filter to only those in the same diagonal row
  const casterDiagonal = grid.getHexById(hexId).getDiagonal()
  const sameRowCandidates = candidates.filter(
    (c) => grid.getHexById(c.hexId).getDiagonal() === casterDiagonal,
  )

  if (sameRowCandidates.length === 0) return null

  calculateDistances(sameRowCandidates, [hexId], grid)

  sameRowCandidates.sort((a, b) => {
    const distA = a.distances.get(hexId) ?? Infinity
    const distB = b.distances.get(hexId) ?? Infinity

    if (distA !== distB) {
      return distA - distB
    }

    // Target-relative tie-break: the searched team's frontmost unit wins.
    return targetTeam === Team.ALLY ? b.hexId - a.hexId : a.hexId - b.hexId
  })

  const target = sameRowCandidates[0]
  if (!target) return null

  return {
    targetHexId: target.hexId,
    targetCharacterId: target.characterId,
  }
}

export interface RowScanOptions {
  // Team to scan for (the candidates), and the front-to-back frame: rows and the
  // within-row order are oriented to this team. Skills scan their own team.
  team: Team
  // Which diagonal rows to reach first (REARMOST = the team's back rows first).
  rowDirection: ScanDirection
  // Within a shared diagonal row, which unit to take first. Defaults to
  // rowDirection (the aligned, common case); set it only for a mixed scan.
  withinRowDirection?: ScanDirection
  // Bound on how far out to scan: 1 = adjacent tiles only; omit = whole grid.
  maxDistance?: number
  // Keep only candidates whose characterId passes this predicate (e.g. a class
  // filter, or excluding companions).
  filter?: (characterId: number) => boolean
}

interface ScannedUnit {
  hexId: number
  characterId: number
  distance: number
  diagonal: number
  // Its place along that row, which rises with the hex id.
  column: number
  order: number
}

/**
 * Every unit on `options.team` in the order a scan by expanding distance rings
 * from the caster reaches them. Within a ring, units are ordered by diagonal row
 * (q - r), then by hex id within a row; rowDirection and withinRowDirection
 * independently choose which end of that team's front-to-back axis comes first.
 *
 * Scan key: (distance asc, diagonal by rowDirection, hex id by withinRowDirection),
 * both the diagonal and hex-id directions flipped when scanning the enemy team.
 *
 * Hex ids increase along the diagonal rows, so when the two directions agree the
 * ordering within each distance ring reduces to a plain hex-id sort (distance
 * still ranks first); only a mixed pair (e.g. rear rows but the front of each
 * row) needs the diagonal ordering to be explicit.
 *
 * Units that share a tile come in their team's order, whichever the directions.
 */
export function rowScanOrder(ctx: SkillContext, options: RowScanOptions): ScannedUnit[] {
  const { grid, hexId, characterId } = ctx
  const center = grid.getHexById(hexId)

  let candidates = getCandidates(grid, options.team, characterId)
  if (options.filter) candidates = candidates.filter((c) => options.filter!(c.characterId))

  const ranked = candidates
    .map((c) => {
      const hex = grid.getHexById(c.hexId)
      return {
        hexId: c.hexId,
        characterId: c.characterId,
        distance: center.distance(hex),
        diagonal: hex.getDiagonal(),
        column: hex.s,
        order: c.order,
      }
    })
    .filter((c) => options.maxDistance === undefined || c.distance <= options.maxDistance)

  const withinRowDirection = options.withinRowDirection ?? options.rowDirection
  const allyTeam = options.team === Team.ALLY
  const rowAscending = allyTeam === (options.rowDirection === ScanDirection.REARMOST)
  const idAscending = allyTeam === (withinRowDirection === ScanDirection.REARMOST)
  return ranked.sort((a, b) => {
    if (a.distance !== b.distance) return a.distance - b.distance
    if (a.diagonal !== b.diagonal)
      return rowAscending ? a.diagonal - b.diagonal : b.diagonal - a.diagonal
    if (a.column !== b.column) return idAscending ? a.column - b.column : b.column - a.column
    return a.order - b.order
  })
}

/** The first unit `rowScanOrder` reaches, or null. */
export function rowScan(ctx: SkillContext, options: RowScanOptions): SkillTargetInfo | null {
  const target = rowScanOrder(ctx, options)[0]
  if (!target) return null

  return {
    targetHexId: target.hexId,
    targetCharacterId: target.characterId,
  }
}

// The enemy on the caster's symmetrical tile, else the nearest enemy to that
// tile by spiral search.
export function mirrorThenSpiralTarget(context: SkillContext): SkillTargetInfo | null {
  const { grid, team, hexId } = context
  const opposingTeam = getOpposingTeam(team)

  const symmetricalHexId = getSymmetricalHexId(grid, hexId)
  if (!symmetricalHexId) return null

  const symmetricalTile = grid.getTileById(symmetricalHexId)
  if (symmetricalTile.characterId && symmetricalTile.team === opposingTeam) {
    return {
      targetHexId: symmetricalHexId,
      targetCharacterId: symmetricalTile.characterId,
    }
  }

  return spiralSearchFromTile(grid, symmetricalHexId, opposingTeam, team)
}
