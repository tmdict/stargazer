/* SSR-guarded, quota-tolerant localStorage helpers shared by the persistence
 * composables and the library stores (saved teams, rosters). Persistence is best-effort
 * everywhere: private mode, disabled storage, or quota failures are silent. */

// The Arena board's autosave, which the season clean-up pass rewrites in place.
export const ARENA_STORAGE_KEY = 'stargazer.arena'

// The Arena page's Honor Duel board, as the text its link carries.
export const DUEL_BOARD_STORAGE_KEY = 'stargazer.hd.board'

export const readStorage = (key: string): string | null => {
  if (import.meta.env.SSR) return null
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

const STORAGE_PREFIX = 'stargazer.'

// Set once the site's storage is cleared: a store still holds what it read, and
// a save of its own before the page reloads must not write that back.
let cleared = false

// Returns whether the write landed, for callers that want to report data loss
// (the saved-team library); board autosave callers ignore it.
export const writeStorage = (key: string, value: string): boolean => {
  if (import.meta.env.SSR || cleared) return false
  try {
    localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}

// Runs `onChange` when another tab writes `key` or clears the site's storage;
// the browser sends no event to the tab that made the change. Returns the
// call that stops it.
export const watchStorage = (key: string, onChange: () => void): (() => void) => {
  if (typeof window === 'undefined') return () => {}
  const onStorage = (event: StorageEvent): void => {
    if (event.key === key || event.key === null) onChange()
  }
  window.addEventListener('storage', onStorage)
  return () => window.removeEventListener('storage', onStorage)
}

// Removes every key the site keeps in this browser. The caller reloads the page
// right after, so every store starts from nothing.
export const clearSiteStorage = (): void => {
  if (import.meta.env.SSR) return
  cleared = true
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith(STORAGE_PREFIX)) localStorage.removeItem(key)
    }
  } catch {
    // Best effort, like every other storage call.
  }
}

export const removeStorage = (key: string): void => {
  if (import.meta.env.SSR) return
  try {
    localStorage.removeItem(key)
  } catch {
    // Best effort, like every other storage call.
  }
}
