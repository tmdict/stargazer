import { onMounted, onUnmounted, watch, type Ref } from 'vue'

import { isComposing, isKeyClick } from '@/utils/keyboard'

interface UseOverlayOptions {
  elementRef: Ref<HTMLElement | undefined | null>
  /** A part of the surface rendered outside `elementRef`, such as a panel
   * teleported to <body>: a click in it is not an outside click. */
  detachedRef?: Ref<Element | undefined | null>
  onClose: () => void
  /** Omit when the component mounts only while open (e.g. CharacterSelectionPopup).
   * Provide when it stays mounted across open/closed transitions
   * (e.g. BaseModal). */
  isOpen?: Ref<boolean>
  /** A window, which covers the page: no click over it reaches what is open
   * under it, and a click outside it is for whatever is open on top of it. */
  modal?: boolean
  /** Hear the outside click before anything under it can stop it. Only for a
   * surface that holds its own opener: a toggle outside it would run after the
   * close and open it again. */
  capture?: boolean
}

interface OpenOverlay {
  modal: boolean
  holds: (target: Node) => boolean
  close: () => void
}

// Every open overlay on the page, the last opened on top.
const openOverlays: OpenOverlay[] = []

/** Whether anything is open over the page, which then has the keys to itself. */
export const isOverlayOpen = (): boolean => openOverlays.length > 0

// Heard on capture and stopped there, so nothing under the top overlay, the
// page's own Escape handlers included, answers the key that closes it.
const onEscape = (e: KeyboardEvent): void => {
  if (e.key !== 'Escape' || isComposing(e)) return
  e.stopPropagation()
  openOverlays.at(-1)?.close()
}

const setOpen = (overlay: OpenOverlay, open: boolean): void => {
  const at = openOverlays.indexOf(overlay)
  if (open === at >= 0) return
  if (open) openOverlays.push(overlay)
  else openOverlays.splice(at, 1)
  if (openOverlays.length === 0) document.removeEventListener('keydown', onEscape, true)
  else document.addEventListener('keydown', onEscape, true)
}

const isOutsidePress = (overlay: OpenOverlay, target: Node): boolean => {
  if (overlay.holds(target)) return false
  const above = openOverlays.slice(openOverlays.indexOf(overlay) + 1)
  return overlay.modal
    ? above.length === 0
    : !above.some((other) => other.modal || other.holds(target))
}

/**
 * Escape-to-close + click-outside-to-close for anything that opens over the
 * page: a window (`modal`), a popup or a dropdown. Escape closes the top one
 * alone. A click outside closes every popup it is outside of, and a window only
 * when nothing was open on top of it.
 */
export function useOverlay({
  elementRef,
  detachedRef,
  onClose,
  isOpen,
  modal = false,
  capture = false,
}: UseOverlayOptions): void {
  const overlay: OpenOverlay = {
    modal,
    holds: (target) =>
      !!elementRef.value?.contains(target) || !!detachedRef?.value?.contains(target),
    close: onClose,
  }

  // The click's target alone doesn't say whether the click was outside. A
  // press that began inside and was let go outside, as when selecting text,
  // clicks what is behind the surface; one detached mid-bubble (a pick removing
  // itself from a list) is inside nothing; and an overlay on top may close
  // before the click gets here. So it is settled where the press starts, which
  // also leaves out the click that opened this overlay.
  let pressedOutside = false
  const onPress = (e: Event): void => {
    pressedOutside = e.target instanceof Node && isOutsidePress(overlay, e.target)
  }
  // A click made with the keyboard has no press of its own.
  const onClickStart = (e: MouseEvent): void => {
    if (isKeyClick(e)) onPress(e)
  }
  const onClick = (e: MouseEvent): void => {
    if (!pressedOutside || !(e.target instanceof Node) || overlay.holds(e.target)) return
    if (isOpen && !isOpen.value) return
    onClose()
  }

  const listen = (open: boolean): void => {
    pressedOutside = false
    setOpen(overlay, open)
    const act = open ? 'addEventListener' : 'removeEventListener'
    document[act]('pointerdown', onPress, true)
    document[act]('click', onClickStart as EventListener, true)
    document[act]('click', onClick as EventListener, capture)
  }

  onMounted(() => {
    if (isOpen) watch(isOpen, listen, { immediate: true })
    else listen(true)
  })
  onUnmounted(() => listen(false))
}
