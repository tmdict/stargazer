import type { Ref } from 'vue'

/* The look of the data-theme region an element sits in, for a panel it moves
 * to <body>: out there the panel would lose the look of a page that keeps one,
 * its dark-content surfaces included. Read while the panel opens. */
export function useThemeRegion(ownerRef: Ref<HTMLElement | undefined | null>) {
  return (): { 'data-theme'?: string; class?: string } => {
    const region = ownerRef.value?.closest('[data-theme]')
    if (!region || region === document.documentElement) return {}
    return {
      'data-theme': region.getAttribute('data-theme') ?? undefined,
      class: region.classList.contains('dark-content') ? 'dark-content' : undefined,
    }
  }
}
