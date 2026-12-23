import { nextTick, onBeforeUnmount, watch, type Ref } from 'vue'

import { focusedElement } from '@/utils/keyboard'

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

// Keeps Tab and Shift+Tab cycling inside a surface: bind the handler it returns
// to the surface's keydown.
export function tabTrap(surface: Ref<HTMLElement | undefined>) {
  return (e: KeyboardEvent): void => {
    const el = surface.value
    if (e.key !== 'Tab' || !el) return
    // What takes no focus cannot be the cycle's ends: a control drawn in a
    // picture (inert, or out of the Tab order), or one that is hidden.
    const focusable = [...el.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
      (node) =>
        node.tabIndex >= 0 && !node.closest('[inert]') && (node.checkVisibility?.() ?? true),
    )
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (!first || !last) {
      e.preventDefault()
      return
    }
    const active = document.activeElement
    if (e.shiftKey && (active === first || active === el)) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && active === last) {
      e.preventDefault()
      first.focus()
    }
  }
}

/**
 * Keyboard focus for a dialog surface. On open, focus moves onto the surface
 * itself (it needs `tabindex="-1"`), so assistive tech announces the dialog and
 * reading starts at its top, or onto the control inside it marked
 * `data-autofocus`; the returned `trapTab`, bound to the surface's keydown,
 * keeps Tab inside it; on close, focus returns to the element that opened it.
 * Clicks on non-focusable content inside the surface focus the surface, so
 * focus never drifts behind the dialog. Escape is the overlay's concern.
 */
export function useFocusTrap(surface: Ref<HTMLElement | undefined>, isOpen: Ref<boolean>) {
  let opener: HTMLElement | SVGElement | null = null

  const giveBack = (): void => {
    // A long press leaves focus on an earlier control, which may have
    // scrolled off screen; the page must not jump back to it.
    if (opener?.isConnected) opener.focus({ preventScroll: true })
    opener = null
  }

  watch(
    isOpen,
    (open) => {
      if (import.meta.env.SSR) return
      if (!open) return giveBack()
      opener = focusedElement()
      // Focusing a surface taller than the viewport would scroll its top gap
      // away.
      void nextTick(() => {
        const el = surface.value
        const first = el?.querySelector<HTMLElement>('[data-autofocus]') ?? el
        first?.focus({ preventScroll: true })
      })
    },
    // Post, since the menu whose row opened the dialog takes the focus back
    // from that row as it closes. Immediate, for a dialog mounted open.
    { immediate: true, flush: 'post' },
  )
  onBeforeUnmount(giveBack)

  return { trapTab: tabTrap(surface) }
}
