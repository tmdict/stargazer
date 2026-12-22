import type { Ref } from 'vue'

export const tabbable = (el: HTMLElement | undefined): HTMLElement[] =>
  el ? [...el.querySelectorAll<HTMLElement>('button:not(:disabled), a[href]')] : []

/* The Tab order an in-place panel has, for one teleported to <body>, which sits
 * after everything else on the page: Tab from the root's last control enters
 * the panel, and Tab or Shift+Tab off either end comes back to that control.
 * `tabIntoPanel` goes on the root's Tab key, `tabOutOfPanel` on the panel's. */
export function useFloatingTabOrder(
  rootRef: Ref<HTMLElement | undefined>,
  panelRef: Ref<HTMLElement | undefined>,
  floating: () => boolean,
) {
  const tabIntoPanel = (e: KeyboardEvent): void => {
    if (!floating() || e.shiftKey) return
    const [first] = tabbable(panelRef.value)
    if (!first || document.activeElement !== tabbable(rootRef.value).at(-1)) return
    e.preventDefault()
    first.focus()
  }

  const tabOutOfPanel = (e: KeyboardEvent): void => {
    if (!floating()) return
    const rows = tabbable(panelRef.value)
    if (document.activeElement !== (e.shiftKey ? rows[0] : rows.at(-1))) return
    // Forward, the key's own action then moves on from that control.
    if (e.shiftKey) e.preventDefault()
    tabbable(rootRef.value).at(-1)?.focus()
  }

  return { tabIntoPanel, tabOutOfPanel }
}
