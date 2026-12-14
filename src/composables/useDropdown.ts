import { onMounted, onUnmounted, readonly, ref, type Ref } from 'vue'

import { isTouchHover } from '@/utils/pointer'
import { useOverlay } from './useOverlay'

/* Open state for a dropdown whose root element wraps both the trigger and the
 * panel, so the trigger's own click never counts as an outside click.
 *
 * - Outside clicks close it (useOverlay), heard on capture so one inside a
 *   modal, which stops its clicks, still counts.
 * - Escape closes only the dropdown: the capture-phase handler stops the key
 *   before bubble-phase handlers (a surrounding modal or popup) see it.
 * - `hover` opens it for mouse pointers. Touch is excluded, as in
 *   useHoverTooltip: a tap fires a synthetic mouseenter whose hover-open the
 *   tap's own click toggle would immediately undo. Leaving waits a grace period
 *   so the cursor can cross the gap between the trigger and the panel.
 * - A panel teleported out of the root is passed as `panelRef`, so a click in
 *   it is not an outside click, and binds the two mouse handlers itself: the
 *   root does not hear the pointer while it is over the panel.
 * - Hover opens one dropdown at a time. A second one closes the first at once:
 *   left to its grace period, it would overlap the new panel of a neighbor.
 *   A dropdown a click opened stays until a click closes it.
 *
 * Bind the two mouse handlers on the root element. */

const HOVER_CLOSE_GRACE_MS = 150

interface OpenDropdown {
  hide: () => void
  rootRef: Ref<HTMLElement | undefined | null>
  panelRef?: Ref<HTMLElement | undefined | null>
}

const openDropdowns = new Set<OpenDropdown>()
let closeHoverOpened: (() => void) | null = null

const isOwnedBy = (dropdown: OpenDropdown, owner: Element): boolean =>
  !!dropdown.rootRef.value && owner.contains(dropdown.rootRef.value)

/* Closes every open dropdown, or with `owner` only those whose root is inside
 * it. For a surface that leaves with no click outside its dropdowns: a popup
 * opened by a long press takes the screen, a sheet or drawer slides away. */
export function closeDropdowns(owner?: Element): void {
  for (const dropdown of [...openDropdowns]) {
    if (!owner || isOwnedBy(dropdown, owner)) dropdown.hide()
  }
}

/* Whether the target is in an open dropdown whose root is inside `owner`,
 * counting a panel teleported out of it. */
export function isInDropdownOf(owner: Element, target: Element): boolean {
  for (const dropdown of openDropdowns) {
    if (!isOwnedBy(dropdown, owner)) continue
    if (dropdown.rootRef.value?.contains(target) || dropdown.panelRef?.value?.contains(target)) {
      return true
    }
  }
  return false
}

/* A link row clicked with a modifier key opens in another tab or window, and
 * the page it was clicked on keeps the choice it had. */
export function opensElsewhere(e: MouseEvent): boolean {
  return e.metaKey || e.ctrlKey || e.shiftKey || e.altKey
}

export function useDropdown({
  rootRef,
  panelRef,
  hover = false,
  onClose,
}: {
  rootRef: Ref<HTMLElement | undefined | null>
  panelRef?: Ref<HTMLElement | undefined | null>
  hover?: boolean
  // Runs whenever an open dropdown closes, whatever closed it.
  onClose?: () => void
}) {
  const open = ref(false)
  let closeTimer: ReturnType<typeof setTimeout> | undefined

  const hide = (): void => {
    clearTimeout(closeTimer)
    if (!open.value) return
    open.value = false
    forget()
    onClose?.()
  }
  const entry: OpenDropdown = { hide, rootRef, panelRef }

  const forget = (): void => {
    openDropdowns.delete(entry)
    if (closeHoverOpened === hide) closeHoverOpened = null
  }

  const show = (): void => {
    clearTimeout(closeTimer)
    open.value = true
    openDropdowns.add(entry)
  }

  const toggle = (): void => (open.value ? hide() : show())

  const onMouseEnter = (): void => {
    if (!hover || isTouchHover()) return
    if (!open.value) {
      closeHoverOpened?.()
      closeHoverOpened = hide
    }
    show()
  }
  const onMouseLeave = (): void => {
    if (!hover || isTouchHover()) return
    clearTimeout(closeTimer)
    closeTimer = setTimeout(hide, HOVER_CLOSE_GRACE_MS)
  }

  useOverlay({
    elementRef: rootRef,
    detachedRef: panelRef,
    isOpen: open,
    onClose: hide,
    capture: true,
  })

  const onKeyDown = (e: KeyboardEvent): void => {
    if (e.key !== 'Escape' || !open.value) return
    e.stopPropagation()
    hide()
  }
  onMounted(() => document.addEventListener('keydown', onKeyDown, { capture: true }))
  onUnmounted(() => {
    document.removeEventListener('keydown', onKeyDown, { capture: true })
    clearTimeout(closeTimer)
    forget()
  })

  return { open: readonly(open), show, hide, toggle, onMouseEnter, onMouseLeave }
}
