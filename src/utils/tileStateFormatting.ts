import type { Point } from '@/lib/layout'
import { State } from '@/lib/types/state'
import { Team } from '@/lib/types/team'

const TILE_FILL_COLORS: Record<State, string> = {
  [State.DEFAULT]: 'var(--tile-fill-default)',
  [State.AVAILABLE_ALLY]: 'var(--tile-fill-ally)',
  [State.AVAILABLE_ENEMY]: 'var(--tile-fill-enemy)',
  [State.OCCUPIED_ALLY]: 'var(--tile-fill-ally)',
  [State.OCCUPIED_ENEMY]: 'var(--tile-fill-enemy)',
  [State.BLOCKED]: 'var(--tile-fill-blocked)',
  [State.BLOCKED_BREAKABLE]: 'var(--tile-fill-breakable)',
}

export const getTileFillColor = (state: State): string =>
  TILE_FILL_COLORS[state] ?? TILE_FILL_COLORS[State.DEFAULT]

// Team colours for SVG drawing, which takes a colour value rather than a CSS
// token; the same as --color-ally and --color-enemy.
export const TEAM_COLORS: Record<Team, string> = {
  [Team.ALLY]: '#36958e',
  [Team.ENEMY]: '#c82333',
}

export const teamTint = (team: Team, alpha: number): string => {
  const rgb = parseInt(TEAM_COLORS[team].slice(1), 16)
  return `rgba(${rgb >> 16}, ${(rgb >> 8) & 255}, ${rgb & 255}, ${alpha})`
}

// Board colours are tokens (variables.css) with a value for each look, so they
// are set through `style`: an SVG attribute does not read var().
const TILE_STROKE_COLOR = 'var(--tile-stroke)'
const TILE_STROKE_COLOR_STRONG = 'var(--tile-stroke-strong)'

// Open ground's outline is dimmer than a deployment tile's or a wall's in the
// dark look.
export const getTileStrokeColor = (state: State): string =>
  state === State.DEFAULT ? 'var(--tile-stroke-default)' : TILE_STROKE_COLOR

// Tile buttons' heavier outline, where open ground is dim only in the dark look.
export const getStrongTileStrokeColor = (state: State): string =>
  state === State.DEFAULT ? 'var(--tile-stroke-strong-default)' : TILE_STROKE_COLOR_STRONG

export const UNIT_FRAME_COLORS: Record<Team, string> = {
  [Team.ALLY]: 'var(--unit-frame-ally)',
  [Team.ENEMY]: 'var(--unit-frame-enemy)',
}

export const getTileHatchFill = (patternId: string, state: State): string | null =>
  state === State.BLOCKED_BREAKABLE ? `url(#${patternId}-breakable)` : null

export const getWallHatchFill = (patternId: string, state: State): string | null =>
  state === State.BLOCKED ? `url(#${patternId}-blocked)` : getTileHatchFill(patternId, state)

export const getWallStrokeColor = (state: State): string | null => {
  if (state === State.BLOCKED) return 'var(--tile-wall-blocked)'
  if (state === State.BLOCKED_BREAKABLE) return 'var(--tile-wall-breakable)'
  return null
}

// Blocked walls draw after breakable ones so the darker stroke wins a shared edge.
export const compareWallDrawOrder = (a: State, b: State): number =>
  Number(a === State.BLOCKED) - Number(b === State.BLOCKED)

// A framed tile's stripes stop inside its inner line. Fractions of the hex
// radius.
const HATCH_INSET = 4 / 18
export const BEVEL_INSET = 2.5 / 18
// The outline Placement tips and the rules page draw in a tile, inside its border
// and bevel, which would hide the dashes.
export const OUTLINE_INSET = 4.5 / 18

export const insetPoints = (corners: Point[], inset: number): string => {
  const cx = corners.reduce((sum, p) => sum + p.x, 0) / corners.length
  const cy = corners.reduce((sum, p) => sum + p.y, 0) / corners.length
  const k = 1 - inset
  return corners.map((p) => `${cx + (p.x - cx) * k},${cy + (p.y - cy) * k}`).join(' ')
}

export const getTileHatchPoints = (corners: Point[]): string => insetPoints(corners, HATCH_INSET)

export const getTileBevelPoints = (corners: Point[]): string => insetPoints(corners, BEVEL_INSET)
