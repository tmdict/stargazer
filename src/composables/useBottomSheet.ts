import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import { useNarrowViewport } from '@/composables/useNarrowViewport'
import { dynamicViewportHeight } from '@/utils/viewport'

/** Collapsed (peek) visible height, in px: `--sheet-peek` in variables.css. */
export const SHEET_PEEK_PX = 56
/** Expanded visible height, as a fraction of the viewport. */
export const SHEET_EXPANDED_FRACTION = 0.8

// A sheet's backdrop catches the taps outside it, except on the site header,
// which sits above the backdrop so that its controls answer the first tap.
// The header passes its taps on here instead.
const outsideTapHandlers = new Set<() => void>()

export function tapOutsideBottomSheets(): void {
  for (const handler of outsideTapHandlers) handler()
}

export function useTapOutsideBottomSheet(handler: () => void): void {
  onMounted(() => outsideTapHandlers.add(handler))
  onBeforeUnmount(() => outsideTapHandlers.delete(handler))
}

interface Options {
  /** Start expanded (vs. peek) when first mounted on a narrow viewport. */
  initialExpanded?: boolean
}

/**
 * Drag-to-resize bottom-sheet state for a `position: fixed` panel.
 *
 * SSR-safe and progressive: the panel's collapsed/expanded *layout* is expected
 * to come from CSS (so the pre-rendered page and the first client render match);
 * this composable only adds the interactive drag (and a tap-to-toggle) once
 * mounted on a touch viewport. `sheetStyle` is `undefined` on desktop so the CSS
 * column layout wins.
 */
export function useBottomSheet(opts: Options) {
  // Called before this composable's own onMounted, so `narrow` is read there
  // already synced.
  const narrow = useNarrowViewport()
  const expanded = ref(false)
  const dragging = ref(false)
  // True while applying a viewport-driven resize; suppresses the transition so the
  // sheet snaps to the new size instead of animating (see onResize).
  const snapping = ref(false)
  const dragDelta = ref(0) // px, positive = dragged down
  const viewportH = ref(800)

  const expandedPx = computed(() => SHEET_EXPANDED_FRACTION * viewportH.value)

  // Live visible height (clamped between peek and expanded), then the translateY
  // that hides everything below it on the expanded-height-tall element.
  const visible = computed(() => {
    const base = expanded.value ? expandedPx.value : SHEET_PEEK_PX
    return Math.max(SHEET_PEEK_PX, Math.min(expandedPx.value, base - dragDelta.value))
  })
  // Height shares the transform's basis so the collapsed peek is exactly `peek`px
  // regardless of how CSS `vh` resolves (vh and the dynamic viewport diverge under mobile
  // toolbars / DevTools emulation, which otherwise hides the collapsed sheet).
  const sheetStyle = computed(() =>
    narrow.value
      ? {
          height: `${expandedPx.value}px`,
          transform: `translateY(${expandedPx.value - visible.value}px)`,
        }
      : undefined,
  )

  let startY = 0
  // Timestamp of the last touch release. Touch devices fire emulated mouse
  // events right after the touch sequence; we use this to ignore them.
  let lastTouchEnd = 0

  // Flick-to-toggle: a quick swipe snaps in its direction regardless of distance.
  const FLICK_VELOCITY = 0.5 // px/ms (≈500 px/s); above this a release is a flick
  let lastMoveY = 0
  let lastMoveTime = 0
  let velocity = 0 // px/ms, positive = downward

  function dragStart(clientY: number) {
    if (!narrow.value) return
    dragging.value = true
    startY = clientY
    dragDelta.value = 0
    lastMoveY = clientY
    lastMoveTime = Date.now()
    velocity = 0
  }
  function dragMove(clientY: number) {
    if (!dragging.value) return
    dragDelta.value = clientY - startY
    const now = Date.now()
    const dt = now - lastMoveTime
    if (dt > 0) {
      velocity = (clientY - lastMoveY) / dt
      lastMoveY = clientY
      lastMoveTime = now
    }
  }
  // A release that toggles the sheet also synthesizes a click, which
  // hit-tests against content that has slid under the finger mid-glide;
  // BottomSheet swallows clicks while this is fresh. The release may be the
  // handle's or a press in the content that the page answers by toggling (a
  // hero picked on release), so every toggle counts.
  const GHOST_CLICK_MS = 400
  let toggledAt = 0
  const justToggled = (): boolean => Date.now() - toggledAt < GHOST_CLICK_MS
  watch(expanded, () => (toggledAt = Date.now()))

  function dragEnd(allowTap = true) {
    if (!dragging.value) return
    dragging.value = false
    // A flick (quick release) wins first: open/close in its direction even on a
    // short swipe. Ignore stale velocity from a finger that paused before lifting.
    const isFlick = Date.now() - lastMoveTime < 100 && Math.abs(velocity) >= FLICK_VELOCITY
    if (isFlick) {
      expanded.value = velocity < 0 // upward → expand, downward → collapse
    } else if (allowTap && Math.abs(dragDelta.value) < 8) {
      // A near-stationary release is a tap (toggle). Content-initiated drags pass
      // allowTap=false so a small overscroll settles back instead of toggling.
      expanded.value = !expanded.value
    } else {
      expanded.value = visible.value >= (SHEET_PEEK_PX + expandedPx.value) / 2
    }
    dragDelta.value = 0
  }

  function onTouchStart(e: TouchEvent) {
    dragStart(e.touches[0]!.clientY)
  }
  function onTouchMove(e: TouchEvent) {
    dragMove(e.touches[0]!.clientY)
  }
  function onTouchEnd() {
    lastTouchEnd = Date.now()
    dragEnd()
  }

  // Mouse drag for narrow desktop (no touch events). Tracks move/up on the window
  // so the drag survives the cursor leaving the element; `onMove` returns whether
  // to preventDefault. `removeMouseListeners` cancels an active drag on unmount.
  let removeMouseListeners: (() => void) | null = null
  function runMouseDrag(onMove: (clientY: number) => boolean, onEnd: () => void) {
    removeMouseListeners?.()
    const move = (e: MouseEvent) => {
      if (onMove(e.clientY)) e.preventDefault()
    }
    const end = () => {
      removeMouseListeners?.()
      onEnd()
    }
    removeMouseListeners = () => {
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseup', end)
      removeMouseListeners = null
    }
    window.addEventListener('mousemove', move)
    window.addEventListener('mouseup', end)
  }

  function onMouseDown(e: MouseEvent) {
    // Skip the emulated mouse event a touch device fires right after a tap,
    // otherwise dragEnd runs twice (touch + mouse) and the toggle snaps back.
    if (Date.now() - lastTouchEnd < 700) return
    dragStart(e.clientY)
    if (!dragging.value) return
    e.preventDefault() // don't text-select while dragging
    runMouseDrag((clientY) => {
      dragMove(clientY)
      return false
    }, dragEnd)
  }

  // State for the content-area drag (swipe-to-expand / overscroll-to-collapse);
  // contentDragStep below holds the gesture rules.
  const CONTENT_DRAG_THRESHOLD = 4 // px of travel before the sheet engages
  let scrollEl: HTMLElement | null = null
  let anchorY = 0
  let startedAtTop = true
  let noDragPress = false

  // A bar fixed inside the sheet (a dock of tabs) marks itself with
  // `data-sheet-no-drag`. It sits outside the scrolling content, so a press
  // there would otherwise count as an at-top pull and drag the sheet shut.
  // So does a row that scrolls sideways: a swipe along it that drifts down
  // would drag the sheet instead. A collapsed sheet has neither to protect, and
  // a swipe up from any part of its peek opens it.
  const startsOnNoDrag = (target: EventTarget | null): boolean =>
    expanded.value && target instanceof Element && target.closest('[data-sheet-no-drag]') !== null

  // Nearest scrollable ancestor of the touch target (the element that owns the
  // sheet's content scroll); null when nothing scrolls (short content).
  function findScrollable(target: EventTarget | null): HTMLElement | null {
    let el = target instanceof HTMLElement ? target : null
    while (el) {
      if (el.scrollHeight > el.clientHeight) {
        const overflowY = getComputedStyle(el).overflowY
        if (overflowY === 'auto' || overflowY === 'scroll') return el
      }
      el = el.parentElement
    }
    return null
  }

  // Begin the sheet drag from the anchor and apply the current position at once.
  function engageDrag(clientY: number): void {
    dragStart(anchorY)
    dragMove(clientY)
  }

  // Drives a content gesture frame. Returns true when the caller should suppress
  // native scroll because the sheet (not the content) is handling the gesture.
  //
  // Native scroll is allowed only while expanded, in three cases: the gesture
  // began in scrolled content (then it stays the content's for its whole life —
  // reaching the top mid-swipe must not hand the remainder to the sheet, so
  // collapsing takes a fresh swipe from the top), the content sits below its
  // top, or the finger moves up at the top. Otherwise the sheet owns the
  // gesture, collapsed (swipe up to expand) or an at-top downward pull (swipe
  // down to collapse), so it suppresses scroll from the first move (the page
  // never drags) and engages the drag past the threshold.
  function contentDragStep(clientY: number): boolean {
    if (dragging.value) {
      dragMove(clientY)
      return true
    }
    if (expanded.value) {
      // The anchor stays live so a permitted pull is measured from the moment
      // the top is reached.
      if (!startedAtTop || (scrollEl && scrollEl.scrollTop > 0)) {
        anchorY = clientY
        return false
      }
      // At the top, moving up: scroll the content, not the sheet.
      if (clientY < anchorY) {
        anchorY = clientY
        return false
      }
    }
    if (Math.abs(clientY - anchorY) > CONTENT_DRAG_THRESHOLD) engageDrag(clientY)
    return true
  }

  function onContentTouchStart(e: TouchEvent) {
    if (!narrow.value) return
    // Judged by the first finger, which every position is read from: a second
    // finger landing elsewhere must not free a press held on the bar.
    noDragPress = startsOnNoDrag(e.touches[0]!.target)
    if (noDragPress) return
    scrollEl = findScrollable(e.target)
    startedAtTop = !scrollEl || scrollEl.scrollTop <= 0
    anchorY = e.touches[0]!.clientY
  }
  function onContentTouchMove(e: TouchEvent) {
    if (!narrow.value || noDragPress) return
    // The first finger changes without a touchstart when an earlier one lifts.
    if (startsOnNoDrag(e.touches[0]!.target)) return
    if (contentDragStep(e.touches[0]!.clientY)) e.preventDefault()
  }
  function onContentTouchEnd() {
    if (!dragging.value) return
    lastTouchEnd = Date.now()
    dragEnd(false)
  }

  function onContentMouseDown(e: MouseEvent) {
    if (!narrow.value || startsOnNoDrag(e.target)) return
    if (Date.now() - lastTouchEnd < 700) return
    scrollEl = findScrollable(e.target)
    startedAtTop = !scrollEl || scrollEl.scrollTop <= 0
    anchorY = e.clientY
    runMouseDrag(contentDragStep, () => dragEnd(false))
  }

  function measure() {
    viewportH.value = dynamicViewportHeight()
  }

  // Off a narrow screen there is no sheet to hold open.
  function settle() {
    measure()
    if (!narrow.value) expanded.value = false
  }

  // Measure now and again next frame: emulated/mobile viewports can report stale
  // dimensions without a settled follow-up resize. During a resize event
  // `narrow` still holds the width before it (a media query reports its change
  // after the resize event and before the frame callbacks), so only the
  // follow-up may collapse the sheet.
  function remeasure() {
    measure()
    if (typeof requestAnimationFrame !== 'undefined') requestAnimationFrame(settle)
  }

  // A toggle provokes resizes of its own (the scroll unlock, a dismissing
  // keyboard), which must not cut the glide short; while its transition window
  // is open, onResize retargets the live transition instead of snapping.
  const TRANSITION_MS = 500 // BottomSheet.vue's transition duration; keep in sync
  let animatingUntil = 0
  watch(expanded, () => {
    animatingUntil = Date.now() + TRANSITION_MS
  })

  // A viewport change (mobile toolbars show/hide on scroll, firing `resize`) must
  // reposition the sheet instantly, never via the transition: the collapsed peek
  // stays pinned only while `height` and `transform` change together, but they
  // animate on different threads (height = layout, transform = compositor) and
  // drift under scroll load, jiggling the peek. `snapping` suppresses the
  // transition until the new geometry has painted.
  function onResize() {
    if (Date.now() < animatingUntil) {
      remeasure()
      return
    }
    snapping.value = true
    remeasure()
    if (typeof requestAnimationFrame !== 'undefined') {
      requestAnimationFrame(() => requestAnimationFrame(() => (snapping.value = false)))
    } else {
      snapping.value = false
    }
  }

  onMounted(() => {
    settle()
    remeasure()
    // Reveal opens it (animating up from the CSS peek) only when asked.
    if (narrow.value && opts.initialExpanded) expanded.value = true
    window.addEventListener('resize', onResize)
  })
  onBeforeUnmount(() => {
    window.removeEventListener('resize', onResize)
    removeMouseListeners?.()
  })

  return {
    narrow,
    justToggled,
    expanded,
    dragging,
    snapping,
    sheetStyle,
    onTouchStart,
    onTouchMove,
    onTouchEnd,
    onMouseDown,
    onContentTouchStart,
    onContentTouchMove,
    onContentTouchEnd,
    onContentMouseDown,
  }
}
