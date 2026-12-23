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
