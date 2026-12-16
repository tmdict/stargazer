// @vitest-environment jsdom
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { ATTR_PARAGON } from '@/lib/characters/attributes'
import type { Roster } from '@/lib/rosters'
import { ROSTERS_SYNC } from '@/lib/sync/file'
import { mergeLibrary, type RemoteLibrary, type Seen } from '@/lib/sync/merge'
import { useRosters } from '@/stores/rosters'
import { stubLocalStorage } from '../fixtures/storage'

let storage: ReturnType<typeof stubLocalStorage>['storage']

beforeEach(() => {
  storage = stubLocalStorage().storage
  setActivePinia(createPinia())
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('rosters store', () => {
  it("stores an import's roster with its name and heroes, and makes it active", () => {
    const rosters = useRosters()
    rosters.create()
    const heroes = { 1: { [ATTR_PARAGON]: 4 }, 2: {} }
    const created = rosters.create({ name: 'Main account', heroes })

    const stored = JSON.parse(storage.get('stargazer.rosters')!) as { id: string }[]
    expect(stored.find((r) => r.id === created!.id)).toMatchObject({ name: 'Main account', heroes })
    expect(rosters.active?.id).toBe(created!.id)
    // A blank name takes the next free automatic one.
    expect(rosters.create({ name: ' ' })?.name).toBe('Roster 3')
  })

  it('makes the first roster a file adds the active one unless told not to, and leaves it alone when it adds none', () => {
    const rosters = useRosters()
    const own = rosters.create({ name: 'Main account' })!
    const file = (names: string[]) =>
      JSON.stringify({
        app: 'stargazer',
        kind: 'rosters',
        exportedAt: '2026-10-24T00:00:00.000Z',
        rosters: names.map((name, i) => ({ id: `r${i}-${name}`, name, heroes: { [i + 1]: {} } })),
      })

    expect(rosters.importRosters(file(['Alt', 'Friend'])).imported).toBe(2)
    expect(rosters.active?.name).toBe('Alt')

    rosters.setActive(own.id)
    expect(rosters.importRosters(file(['Alt', 'Friend'])).imported).toBe(0)
    expect(rosters.active?.id).toBe(own.id)
    expect(rosters.importRosters(file(['Third']), { activate: false }).imported).toBe(1)
    expect(rosters.active?.id).toBe(own.id)
  })

  it("exports the rosters another tab saved, and lists them on that tab's storage event", () => {
    const rosters = useRosters()
    rosters.create({ name: 'Main account' })
    const stored = JSON.parse(storage.get('stargazer.rosters')!) as { name: string }[]
    storage.set(
      'stargazer.rosters',
      JSON.stringify([...stored, { ...stored[0], id: 'other-tab', name: 'Alt' }]),
    )

    expect(rosters.exportRosters().rosters.map((r) => r.name)).toEqual(['Main account', 'Alt'])
    expect(rosters.count).toBe(1)
    window.dispatchEvent(new StorageEvent('storage', { key: 'stargazer.rosters' }))
    expect(rosters.count).toBe(2)
  })

  it("keeps the active roster active under Drive's id for it, and leaves All heroes when a sync deletes it", () => {
    const rosters = useRosters()
    const own = rosters.create({ name: 'Main account', heroes: { 1: {} } })!
    let seen: Seen = {}
    const sync = (remote: RemoteLibrary<Roster>): void => {
      const outcome = rosters.applySync((current) =>
        mergeLibrary(
          {
            local: current,
            seen,
            remote,
            now: 0,
            bigDelete: { choice: 'apply', ids: ['on-drive'] },
          },
          ROSTERS_SYNC,
        ),
      )
      if (outcome.status === 'merged') seen = outcome.seen
    }

    sync({ records: [{ rev: 1, record: { ...own, id: 'on-drive' } }], deleted: [], unread: [] })
    expect(rosters.rosters.map((r) => r.id)).toEqual(['on-drive'])
    expect(rosters.activeId).toBe('on-drive')

    sync({ records: [], deleted: [{ id: 'on-drive', rev: 2, at: 0 }], unread: [] })
    expect(rosters.count).toBe(0)
    expect(rosters.activeId).toBeNull()
  })
})
