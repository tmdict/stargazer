import { nextTick, onMounted, onUnmounted, readonly, ref, watch, type Ref } from 'vue'

import { isTouchHover } from '@/utils/pointer'
import { closeDropdowns, isInDropdownOf } from './useDropdown'

/* Open state for a drawer that a tab on the page edge opens.
 *
 * - A mouse opens it by hovering the tab and keeps it open while the pointer
 *   is on the tab, the drawer or a dropdown opened from the drawer, whose
 *   panel may float outside it. Leaving waits a grace period.
 * - A press on the tab closes an open drawer, however it opened. On a closed
 *   one it opens it pinned, the way in for touch and the keyboard: a pinned
 *   drawer stays when the mouse leaves, and a press outside or Escape closes it.
 * - Closing takes the drawer's own dropdowns with it and no others: the
 *   pointer may have left for another menu.
 * - Closing slides the tab back, possibly under a pointer that has not moved,
 *   which the browser reports as the pointer entering the tab. Hover stays off
 *   until the pointer really moves, or the drawer would reopen at once.
 * - `settle` is for the page to call after a pick in the drawer: the drawer
 *   stays under a mouse that is still on it, so several picks can follow, and
 *   closes otherwise. A touch or pen press ends any hover a mouse left behind,
 *   since those pointers send no mouse events to end it.
 * - While `held` is on, the drawer is a fixed part of the page: open, with
 *   nothing able to close it and any earlier pin dropped. Hover is still
 *   followed, so the drawer settles when the hold ends. */

const LEAVE_GRACE_MS = 250

export function useHoverDrawer({
  tabRef,
  panelRef,
  held,
}: {
  tabRef: Ref<HTMLElement | undefined | null>
  panelRef: Ref<HTMLElement | undefined | null>
  held?: Ref<boolean>
}) {
  const open = ref(false)
  let pinned = false
  let hovering = false
  let leaveTimer: ReturnType<typeof setTimeout> | undefined
  let hoverPaused = false
  let pointerAt: [number, number] | null = null

  const isInside = (target: EventTarget | null): boolean => {
    if (!(target instanceof Element)) return false
    if (tabRef.value?.contains(target) || panelRef.value?.contains(target)) return true
    return !!panelRef.value && isInDropdownOf(panelRef.value, target)
  }

  const hide = (): void => {
    clearTimeout(leaveTimer)
    leaveTimer = undefined
    if (held?.value || !open.value) return
    const hadFocus = !!panelRef.value?.contains(document.activeElement)
    open.value = false
    pinned = false
    hoverPaused = hovering
    hovering = false
    if (panelRef.value) closeDropdowns(panelRef.value)
    // After the next render: the pick that ends a hold is also what puts the
    // tab on the page.
    if (hadFocus) void nextTick(() => tabRef.value?.focus())
  }

  const leave = (): void => {
    hovering = false
    if (pinned || leaveTimer !== undefined) return
    leaveTimer = setTimeout(hide, LEAVE_GRACE_MS)
  }

  const stay = (): void => {
    hovering = true
    clearTimeout(leaveTimer)
    leaveTimer = undefined
  }

  // Only a mouse hovers. A touch or pen press enters the tab on its way to the
  // click, and a drawer opened here would be closed by that same click.
  const onTabEnter = (e: PointerEvent): void => {
    if (hoverPaused || e.pointerType !== 'mouse') return
    stay()
    open.value = true
  }

  const onTabPress = (): void => {
    if (open.value) return hide()
    pinned = true
    open.value = true
  }

  const settle = (): void => {
    if (!hovering) hide()
  }

  const onMouseOver = (e: MouseEvent): void => {
    if (isTouchHover()) return
    if (isInside(e.target)) stay()
    else leave()
  }
  const onMouseMove = (e: MouseEvent): void => {
    const moved = !pointerAt || pointerAt[0] !== e.clientX || pointerAt[1] !== e.clientY
    pointerAt = [e.clientX, e.clientY]
    if (moved) hoverPaused = false
  }
  const onPointerDown = (e: PointerEvent): void => {
    if (e.pointerType && e.pointerType !== 'mouse') hovering = false
    if (!isInside(e.target)) hide()
  }
  // Bubble phase on the window: a dropdown or popup open inside the drawer
  // stops the key on its way, so Escape closes that first.
  const onKeyDown = (e: KeyboardEvent): void => {
    if (e.key === 'Escape') hide()
  }

  const listen = (on: boolean): void => {
    const act = on ? 'addEventListener' : 'removeEventListener'
    document[act]('mouseover', onMouseOver as EventListener)
    document.documentElement[act]('mouseleave', leave)
    document[act]('pointerdown', onPointerDown as EventListener, true)
    window[act]('keydown', onKeyDown as EventListener)
  }
  watch(open, listen)
  if (held) {
    watch(
      held,
      (on) => {
        if (on) {
          pinned = false
          open.value = true
        } else settle()
      },
      { immediate: true },
    )
  }
  onMounted(() => document.addEventListener('mousemove', onMouseMove, { passive: true }))
  onUnmounted(() => {
    clearTimeout(leaveTimer)
    listen(false)
    document.removeEventListener('mousemove', onMouseMove)
  })

  return { open: readonly(open), onTabEnter, onTabPress, settle }
}
