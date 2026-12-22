import { isNarrowBreakpoint, type Breakpoint } from '@/utils/breakpoints'

/* How a row of team boards (BoardsRow) arranges and sizes its boards: shared by
 * the Teams page and the read-only multi-board share view. */

// A board's hex radius when the row has room to spare, and in a row that scrolls.
const MAX_RADIUS: Record<Breakpoint, number> = {
  wide: 36,
  desktop: 32,
  laptop: 32,
  tablet: 30,
  mobile: 23,
}

// A fitted board stops shrinking here, just under the phone's size: smaller
// tiles are hard to hit by touch, and wide touch screens share the fitted layout.
const MIN_FITTED_RADIUS = 22

const MAX_PER_ROW = 3

// Boards that would split into rows stand in one row instead where they all fit
// in it at this size or more, the full size below the widest breakpoint.
const ONE_ROW_MIN_RADIUS = 32

export interface BoardsRowRoom {
  // The row's inner width.
  width: number
  gap: number
  // What a board's own frame adds to its width.
  frame: number
  // A board's width in hex radii.
  boardRadii: number
}

export interface BoardsRowFit {
  // Boards per row: the board count when they stand in one row.
  columns: number
  radius: number
}

// The width to fit to after a new measurement. Smaller boards can make a classic
// scrollbar go, which widens the room by the scrollbar's width, and the larger
// boards that fit there bring it back: the boards would switch between the two
// sizes without end. So the room only counts as wider once it grows by more than
// a scrollbar.
export function settledRoomWidth(
  fitted: number | undefined,
  measured: number,
  scrollbar: number,
): number {
  const grewByAScrollbar =
    fitted !== undefined && measured > fitted && measured - fitted <= scrollbar
  return grewByAScrollbar ? fitted : measured
}

// Boards per row where the width sets no limit: `wrap` is the Wrap toggle, which
// only counts where the boards split into rows.
export function boardsPerRow(count: number, wrap: boolean): number {
  return wrap && count > MAX_PER_ROW ? Math.ceil(count / 2) : count
}

// Without `room` (nothing measured yet) the boards take their largest size.
export function fitBoardsRow(
  count: number,
  wrap: boolean,
  breakpoint: Breakpoint,
  room: BoardsRowRoom | null,
): BoardsRowFit {
  const max = MAX_RADIUS[breakpoint]
  const splits = count > MAX_PER_ROW
  if (isNarrowBreakpoint(breakpoint) || (splits && !wrap)) return { columns: count, radius: max }

  const split = boardsPerRow(count, wrap)
  if (!room) return { columns: split, radius: max }

  const fit = (perRow: number): number =>
    ((room.width - room.gap * (perRow - 1)) / perRow - room.frame) / room.boardRadii
  let columns = fit(count) >= ONE_ROW_MIN_RADIUS ? count : split
  while (columns > 2 && fit(columns) < MIN_FITTED_RADIUS) columns--

  // Whole tenths leave the slack that layout rounding needs: a row exactly as
  // wide as its room can round up past it and scroll.
  const radius = Math.floor(fit(columns) * 10) / 10
  return { columns, radius: Math.min(max, Math.max(MIN_FITTED_RADIUS, radius)) }
}
