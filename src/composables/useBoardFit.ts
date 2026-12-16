import { onUnmounted, toValue, type MaybeRefOrGetter } from 'vue'

import { useElementResize } from '@/composables/useElementResize'
import { useGrids } from '@/stores/grids'

/* Sizes a page's single board to a phone's width (the grid store applies it only
 * at the mobile breakpoint): the board fills its column, and only the column's
 * width changes it, so a shorter screen or content above the board pushes the
 * board down instead of resizing it. The column's width doesn't depend on the
 * board's size, so the fit never feeds back into itself. */
export function useBoardFit(column: MaybeRefOrGetter<HTMLElement | undefined>): void {
  const grids = useGrids()

  const fit = (): void => {
    const columnEl = toValue(column)
    const ctx = grids.active
    if (!columnEl || !ctx) return
    const style = getComputedStyle(columnEl)
    const width =
      columnEl.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
    grids.fitMobileBoard(width / ctx.flatWidthInRadii)
  }

  useElementResize(column, fit)

  onUnmounted(() => {
    grids.fitMobileBoard(null)
  })
}
