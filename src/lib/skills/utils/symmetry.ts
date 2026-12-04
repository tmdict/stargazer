import { getOpposingTeam } from '../../characters/character'
import type { Grid } from '../../grid'
import { Hex } from '../../hex'
import { getTeamFromTileState } from '../../types/state'
import type { SkillContext, SkillLine, TilePaint } from '../skill'
import { dashedBorders } from './line'

/**
 * Mirror of a hex across the board's middle diagonal (the q = r line).
 * Swapping q and r reflects the position while keeping a valid cube
 * coordinate (q + r + s stays 0), so this works on any grid, not just the
 * full arena. Hexes on the middle diagonal mirror to themselves.
 */
export function mirrorHex(hex: Hex): Hex {
  return new Hex(hex.r, hex.q, hex.s)
}

/** The mirrored hex's id, or undefined when the mirrored position is off-grid. */
export function getSymmetricalHexId(grid: Grid, hexId: number): number | undefined {
  return grid.getTileOrUndefined(mirrorHex(grid.getHexById(hexId)))?.hex.getId()
}

/**
 * The caster's mirrored tile and its six neighbours: a border on those in the
 * opposing team's zone, occupied or not, and a dashed border on those in
 * neither team's zone. The caster's own zone is left out.
 */
export function mirrorArea(
  ctx: SkillContext,
  color: string,
): { tiles: TilePaint[]; lines: SkillLine[] } {
  const symId = getSymmetricalHexId(ctx.grid, ctx.hexId)
  if (symId === undefined) return { tiles: [], lines: [] }

  const opposingTeam = getOpposingTeam(ctx.team)
  const symHex = ctx.grid.getHexById(symId)

  const tiles: TilePaint[] = []
  const neither: Hex[] = []
  for (const hex of [symHex, ...symHex.getNeighbors()]) {
    const tile = ctx.grid.getTileOrUndefined(hex)
    if (!tile) continue
    const team = getTeamFromTileState(tile.state)
    if (team === opposingTeam) tiles.push({ hexId: tile.hex.getId(), color })
    else if (team === null) neither.push(tile.hex)
  }
  return { tiles, lines: dashedBorders(neither, color) }
}
