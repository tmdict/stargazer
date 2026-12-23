import { onMounted, onUnmounted, watch, type Ref } from 'vue'

import { isComposing } from '@/utils/keyboard'

interface UseOverlayOptions {
  elementRef: Ref<HTMLElement | undefined | null>
  /** A part of the surface rendered outside `elementRef`, such as a panel
   * teleported to <body>: a click in it is not an outside click. */
  detachedRef?: Ref<HTMLElement | undefined | null>
  onClose: () => void
  /** Omit when the component mounts only while open (e.g. CharacterSelectionPopup).
   * Provide when it stays mounted across open/closed transitions
   * (e.g. BaseModal); handlers no-op while `false`. */
  isOpen?: Ref<boolean>
  clickOutsideDelay?: number
  /** Hear the outside click before a surface around this one (a modal's
   * container) can stop it. Only for a surface that holds its own opener: a
   * toggle outside it would run after the close and open it again. */
  capture?: boolean
}

const DEFAULT_DELAY_MS = 50

/**
 * Escape-to-close + click-outside-to-close for modal-style surfaces.
 *
 * The click-outside listener is re-armed (with a small delay) on every
 * false→true transition of `isOpen`. The opening click (e.g. on a sibling
 * "info" button) keeps bubbling up to the document-level listener in the
 * same event, and Vue's prop propagation across parent→child can race that
 * bubble. Without the delay the panel can close itself on the click that
 * opened it. The delay defers attachment past the open-click rather than
 * depending on microtask scheduling we can't reliably observe.
 */
export function useOverlay({
  elementRef,
  detachedRef,
  onClose,
  isOpen,
  clickOutsideDelay = DEFAULT_DELAY_MS,
  capture = false,
}: UseOverlayOptions): void {
  const handleEscape = (e: KeyboardEvent) => {
    if (e.key !== 'Escape' || isComposing(e)) return
    if (isOpen && !isOpen.value) return
    onClose()
  }

  const isInside = (target: Node): boolean =>
    !!elementRef.value?.contains(target) || !!detachedRef?.value?.contains(target)

  // The click's target alone doesn't say whether the click was outside. One
  // detached mid-bubble (a pick removing itself from a list, a hero removed by
  // the click) is inside nothing, and a press that began inside and was let go
  // outside, as when selecting text, clicks what is behind the surface. So
  // record where the press started, on capture, before any handler can detach
  // it, and attribute the click to that.
  let pressStartedInside = false

  const handlePointerDown = (e: PointerEvent) => {
    pressStartedInside = e.target instanceof Node && isInside(e.target)
  }

  const handleClickOutside = (e: MouseEvent) => {
    if (isOpen && !isOpen.value) return
    if (!elementRef.value || !(e.target instanceof Node)) return
    if (isInside(e.target)) return
    // A click made with the keyboard (no `detail`) has no press of its own.
    if (pressStartedInside && (e.detail > 0 || !e.target.isConnected)) return
    onClose()
  }

  let pendingTimer: ReturnType<typeof setTimeout> | null = null
  let clickAttached = false

  const attachClick = () => {
    pendingTimer = null
    if (clickAttached) return
    // A press from before this arm (or during its delay) was not observed for
    // this surface; treat it as outside rather than trusting a stale flag.
    pressStartedInside = false
    document.addEventListener('pointerdown', handlePointerDown, true)
    document.addEventListener('click', handleClickOutside, capture)
    clickAttached = true
  }

  const detachClick = () => {
    if (pendingTimer) {
      clearTimeout(pendingTimer)
      pendingTimer = null
    }
    if (clickAttached) {
      document.removeEventListener('pointerdown', handlePointerDown, true)
      document.removeEventListener('click', handleClickOutside, capture)
      clickAttached = false
    }
  }

  const armClick = () => {
    detachClick()
    if (clickOutsideDelay > 0) {
      pendingTimer = setTimeout(attachClick, clickOutsideDelay)
    } else {
      attachClick()
    }
  }

  onMounted(() => {
    document.addEventListener('keydown', handleEscape)
    if (isOpen) {
      watch(
        isOpen,
        (open) => {
          if (open) armClick()
          else detachClick()
        },
        { immediate: true },
      )
    } else {
      armClick()
    }
  })

  onUnmounted(() => {
    document.removeEventListener('keydown', handleEscape)
    detachClick()
  })
}
