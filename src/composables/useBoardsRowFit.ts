import {
  computed,
  onScopeDispose,
  ref,
  toValue,
  watch,
  type ComputedRef,
  type MaybeRefOrGetter,
} from 'vue'

import { useElementResize } from '@/composables/useElementResize'
import { useGrids } from '@/stores/grids'
import {
  fitBoardsRow,
  settledRoomWidth,
  type BoardsRowFit,
  type BoardsRowRoom,
} from '@/utils/boardsRowFit'
import type { Breakpoint } from '@/utils/breakpoints'
import { scrollbarGutter } from '@/utils/viewport'

const px = (value: string): number => parseFloat(value) || 0

const sideBorders = (style: CSSStyleDeclaration): number =>
  px(style.borderLeftWidth) + px(style.borderRightWidth)

// The width a box's own padding takes from its content, and its border too
// where the box is measured from outside.
const sideInset = (el: Element, border: boolean): number => {
  const style = getComputedStyle(el)
  const padding = px(style.paddingLeft) + px(style.paddingRight)
  return border ? padding + sideBorders(style) : padding
}

// The width classic scrollbars take from a column: the window's and its own.
const scrollbarWidth = (columnEl: HTMLElement): number =>
  scrollbarGutter() +
  columnEl.offsetWidth -
  columnEl.clientWidth -
  sideBorders(getComputedStyle(columnEl))

interface BoardsRowElements {
  row: MaybeRefOrGetter<HTMLElement | undefined>
  // The boards' direct parent.
  track: MaybeRefOrGetter<HTMLElement | undefined>
  // An ancestor that bounds the row where the row's own width follows its
  // boards (a card that shrinks to them). Absent, the row bounds itself.
  column: MaybeRefOrGetter<HTMLElement | undefined>
}

/* Sizes every board on the page so a row of them fits the room it has, and
 * gives the row its boards per row (fitBoardsRow). While it runs the size is the
 * row's, not the breakpoint's (hexSizeMode). The room is measured from a box
 * whose width the boards don't decide, so a fit never feeds back into itself. */
export function useBoardsRowFit(
  { row, track, column }: BoardsRowElements,
  wrap: MaybeRefOrGetter<boolean>,
  breakpoint: MaybeRefOrGetter<Breakpoint>,
): ComputedRef<BoardsRowFit> {
  const grids = useGrids()
  const measured = ref<Omit<BoardsRowRoom, 'boardRadii'> | null>(null)
  let widestScrollbar = 0

  // Disposal is synchronous, so a page that mounts next finds the mode reset.
  grids.hexSizeMode = 'row'
  onScopeDispose(() => {
    grids.hexSizeMode = 'breakpoint'
  })

  const measure = (): void => {
    const rowEl = toValue(row)
    const trackEl = toValue(track)
    const board = trackEl?.firstElementChild
    if (!rowEl || !trackEl || !board) return
    const columnEl = toValue(column) ?? rowEl
    let width = columnEl.clientWidth - sideInset(columnEl, false)
    for (let el: Element | null = rowEl; el && el !== columnEl; el = el.parentElement) {
      width -= sideInset(el, true)
    }
    // A hidden row (another tab of the page is showing) keeps its last fit.
    if (width <= 0) return
    widestScrollbar = Math.max(widestScrollbar, scrollbarWidth(columnEl))
    measured.value = {
      width: settledRoomWidth(measured.value?.width, width, widestScrollbar),
      gap: px(getComputedStyle(trackEl).columnGap),
      frame: sideInset(board, true),
    }
  }

  useElementResize(() => toValue(column) ?? toValue(row), measure)

  const fit = computed(() => {
    const boardRadii = grids.contexts[0]?.flatWidthInRadii
    const room = measured.value && boardRadii ? { ...measured.value, boardRadii } : null
    return fitBoardsRow(grids.contexts.length, toValue(wrap), toValue(breakpoint), room)
  })

  watch(
    () => fit.value.radius,
    (radius) => {
      grids.hexSize = { x: radius, y: radius }
    },
    { immediate: true },
  )

  return fit
}
