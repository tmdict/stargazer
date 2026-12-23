import { afterEach, expect, it, vi } from 'vitest'

afterEach(() => vi.unstubAllGlobals())

// A tab open across two deploys stopped recovering a page it had recovered once.
it('recovers a page once per page load, and again after a later deploy', async () => {
  const stored = new Map<string, string>()
  vi.stubGlobal('sessionStorage', {
    getItem: (key: string) => stored.get(key) ?? null,
    setItem: (key: string, value: string) => void stored.set(key, value),
    removeItem: (key: string) => void stored.delete(key),
  })
  const location = { origin: 'https://site.test', pathname: '/', search: '', assign: () => {} }
  vi.stubGlobal('window', { location })
  // The module runs again on every page load, with what the tab has stored.
  const pageLoad = async () => {
    vi.resetModules()
    return import('@/utils/chunkRecovery')
  }

  expect((await pageLoad()).reloadOntoCurrentBuild('/teams')).toBe(true)
  expect((await pageLoad()).reloadOntoCurrentBuild('/teams')).toBe(false)
  expect((await pageLoad()).reloadOntoCurrentBuild('/teams')).toBe(true)
})
