import { describe, expect, it } from 'vitest'

import { fitBoardsRow, settledRoomWidth, type BoardsRowRoom } from '@/utils/boardsRowFit'

// The smallest radius a fitted board takes.
const MIN_FITTED_RADIUS = 22

// A Teams board: 13 radii wide, a 20px frame, 12px between boards.
const room = (width: number): BoardsRowRoom => ({ width, gap: 12, frame: 20, boardRadii: 13 })

// The widest row's width for a fit.
const rowWidth = (columns: number, radius: number): number =>
  columns * (13 * radius + 20) + 12 * (columns - 1)

describe('fitBoardsRow', () => {
  it('shrinks five boards so three fit across', () => {
    const fit = fitBoardsRow(5, true, 'laptop', room(1200))
    expect(fit.columns).toBe(3)
    expect(fit.radius).toBeLessThan(32)
    expect(rowWidth(3, fit.radius)).toBeLessThanOrEqual(1200)
    expect(rowWidth(3, fit.radius + 0.1)).toBeGreaterThan(1200)
  })

  it('never sizes a board above the breakpoint size', () => {
    expect(fitBoardsRow(5, true, 'laptop', room(2000))).toEqual({ columns: 3, radius: 32 })
    expect(fitBoardsRow(5, true, 'wide', room(2000))).toEqual({ columns: 3, radius: 36 })
  })

  it('puts every board in one row once they fit at the standard full size', () => {
    const widest = rowWidth(5, 32)
    expect(fitBoardsRow(5, true, 'wide', room(widest - 1)).columns).toBe(3)
    expect(fitBoardsRow(5, true, 'wide', room(widest))).toEqual({ columns: 5, radius: 32 })
    expect(fitBoardsRow(5, true, 'wide', room(4000))).toEqual({ columns: 5, radius: 36 })
  })

  it('goes two across when three would fall under the smallest fitted size', () => {
    const narrowest = rowWidth(3, MIN_FITTED_RADIUS)
    expect(fitBoardsRow(5, true, 'laptop', room(narrowest)).columns).toBe(3)
    expect(fitBoardsRow(5, true, 'laptop', room(narrowest - 1)).columns).toBe(2)
    expect(fitBoardsRow(3, true, 'laptop', room(narrowest - 1)).columns).toBe(2)
  })

  it('holds the smallest fitted size when two across no longer fit', () => {
    expect(fitBoardsRow(5, true, 'laptop', room(400))).toEqual({
      columns: 2,
      radius: MIN_FITTED_RADIUS,
    })
  })

  it('splits four boards two and two', () => {
    expect(fitBoardsRow(4, true, 'wide', room(1500)).columns).toBe(2)
  })

  it('keeps one row at full size with the Wrap toggle off', () => {
    expect(fitBoardsRow(5, false, 'laptop', room(1200))).toEqual({ columns: 5, radius: 32 })
  })

  it('fits up to three boards whatever the Wrap toggle says', () => {
    expect(fitBoardsRow(3, false, 'laptop', room(1200))).toEqual(
      fitBoardsRow(3, true, 'laptop', room(1200)),
    )
  })

  it('keeps one scrolling row on the narrow layouts', () => {
    expect(fitBoardsRow(5, true, 'tablet', room(700))).toEqual({ columns: 5, radius: 30 })
    expect(fitBoardsRow(5, true, 'mobile', room(380))).toEqual({ columns: 5, radius: 23 })
  })
})

// With always-visible scrollbars the boards switched between two sizes without
// end: the smaller size hid the page's scrollbar, the room that freed fitted the
// larger size, and the larger size brought the scrollbar back.
describe('settledRoomWidth', () => {
  it('keeps the fitted width when the room grows by no more than a scrollbar', () => {
    expect(settledRoomWidth(1185, 1200, 15)).toBe(1185)
  })

  it('takes a room that grows by more than a scrollbar, or shrinks', () => {
    expect(settledRoomWidth(1185, 1201, 15)).toBe(1201)
    expect(settledRoomWidth(1200, 1185, 15)).toBe(1185)
  })
})
