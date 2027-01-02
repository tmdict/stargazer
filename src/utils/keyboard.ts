// A key pressed while an input method composes text (Chinese, Korean,
// Japanese) belongs to the composition: Enter confirms it, Esc drops it and
// the arrows pick a candidate. keyCode 229 covers browsers that omit
// isComposing.
export const isComposing = (event: KeyboardEvent): boolean =>
  event.isComposing || event.keyCode === 229

// Enter and Space on something that acts as a button but is none, such as a
// portrait that is also dragged: bound to its keydown, they click it, with the
// Shift key that a click would carry.
export function clickOnKey(event: KeyboardEvent): void {
  const { key, repeat, shiftKey, target, currentTarget } = event
  if ((key !== 'Enter' && key !== ' ') || target !== currentTarget) return
  event.preventDefault()
  if (repeat) return
  currentTarget?.dispatchEvent(
    new MouseEvent('click', { bubbles: true, cancelable: true, shiftKey }),
  )
}

// Whether a click came from a key press, or from a screen reader's own click.
export const isKeyClick = (event: MouseEvent): boolean => event.detail === 0

// The arrow keys, Home and End on a row of tabs: bound to its keydown, they open
// the tab they lead to and move the focus there. Only the open tab is in the Tab
// order, so without them the others are out of the keyboard's reach.
export function openTabOnKey(
  event: KeyboardEvent,
  keys: readonly string[],
  open: (key: string) => void,
): void {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  const tabs = [
    ...(event.currentTarget as HTMLElement).querySelectorAll<HTMLElement>('[role="tab"]'),
  ]
  const at = tabs.findIndex((tab) => tab === event.target)
  const to = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: tabs.length - 1 }[event.key]
  if (at < 0 || to === undefined) return
  event.preventDefault()
  const next = (to + tabs.length) % tabs.length
  open(keys[next]!)
  tabs[next]!.focus()
}

// A board's tiles take the focus too, and are SVG.
export const focusedElement = (): HTMLElement | SVGElement | null => {
  const active = document.activeElement
  return active instanceof HTMLElement || active instanceof SVGElement ? active : null
}

// For what takes the focus as it opens: call it then, and what it returns gives
// the focus back, to what held it or to `to`. The focus shows only if it showed
// before. Left to itself, a browser goes by the last key and would mark a button
// pressed with the mouse because something was typed since.
export function holdFocus(): (to?: HTMLElement | SVGElement | null) => void {
  const held = focusedElement()
  const focusVisible = !!held?.matches(':focus-visible')
  return (to = held) => {
    // What held it may have scrolled off screen since; the page must not jump
    // back to it.
    if (to?.isConnected) to.focus({ preventScroll: true, focusVisible })
  }
}

// Whether a key pressed there types a character or moves a value, which a checkbox
// has no use for.
export const isTextField = (target: EventTarget | null): boolean =>
  target instanceof HTMLInputElement
    ? target.type !== 'checkbox'
    : target instanceof HTMLElement && (target.tagName === 'TEXTAREA' || target.isContentEditable)
