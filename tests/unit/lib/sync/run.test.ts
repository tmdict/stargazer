import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { parseSyncFile, serializeSyncFile, TEAMS_SYNC } from '@/lib/sync/file'
import type { DeleteAnswer } from '@/lib/sync/merge'
import {
  emptyNote,
  syncLibrary,
  type DriveFiles,
  type LibraryNote,
  type LibraryPort,
  type SyncOutcome,
} from '@/lib/sync/run'
import { encodeTeamData } from '@/lib/teams/codec'
import { canonicalTeamData, type SavedTeam } from '@/lib/teams/savedTeam'
import { Team } from '@/lib/types/team'
import { useTeamLibrary } from '@/stores/teamLibrary'
import { stubLocalStorage } from '../../fixtures/storage'

const LIBRARY_KEY = 'stargazer.teams.saved'
const FILE = TEAMS_SYNC.file

// Distinct content per hex.
const boards = (hex: number): string =>
  canonicalTeamData(encodeTeamData({ boards: [{ m: 'arena1', c: [[1, hex, Team.ALLY]] }] }))!

const team = (id: string, hex = 11, name = id): SavedTeam => ({
  id,
  name,
  mode: '1v1',
  data: boards(hex),
  createdAt: 1,
  updatedAt: 1,
})

const fileOf = (...entries: [rev: number, record: SavedTeam][]): string =>
  serializeSyncFile(TEAMS_SYNC.kind, {
    records: entries.map(([rev, record]) => ({ rev, record })),
    deleted: [],
    unread: [],
  })

// Stands in for Drive's checksum: the same for the same text only.
const checksumOf = (text: string): string => `${text.length}:${text}`

/* Drive's hidden folder in memory. `beforeFind` runs ahead of each lookup, to
 * stand in for another device, and `offline` makes a save fail. */
function fakeDrive() {
  const files = new Map<string, string>()
  const state = { downloads: 0, offline: false, beforeFind: [] as (() => void)[] }
  const drive: DriveFiles = {
    find: async (name) => {
      state.beforeFind.shift()?.()
      const text = files.get(name)
      return text === undefined ? null : { id: name, checksum: checksumOf(text) }
    },
    download: async (id) => {
      state.downloads++
      return files.get(id)!
    },
    upload: async (name, _id, text) => {
      if (state.offline) throw new Error('offline')
      files.set(name, text)
      return { id: name, checksum: checksumOf(text) }
    },
  }
  return { files, state, drive }
}

let storage: Map<string, string>
let setItemSpy: ReturnType<typeof stubLocalStorage>['setItemSpy']
let cloud: ReturnType<typeof fakeDrive>
let note: LibraryNote

const names = (): string[] =>
  useTeamLibrary()
    .teams.map((t) => t.name)
    .sort()

const onDrive = (): string[] =>
  parseSyncFile(cloud.files.get(FILE)!, TEAMS_SYNC)!
    .records.map((entry) => entry.record.name)
    .sort()

const sync = (bigDelete?: DeleteAnswer): Promise<SyncOutcome> => {
  const library = useTeamLibrary()
  const port: LibraryPort<SavedTeam> = {
    records: () => library.teams,
    applySync: library.applySync,
    persisted: () => library.persisted,
  }
  return syncLibrary(TEAMS_SYNC, {
    drive: cloud.drive,
    library: port,
    note,
    saveNote: (next) => {
      note = next
    },
    now: 1_000,
    bigDelete,
  })
}

beforeEach(() => {
  vi.stubEnv('SSR', false)
  ;({ storage, setItemSpy } = stubLocalStorage())
  setActivePinia(createPinia())
  cloud = fakeDrive()
  note = emptyNote()
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('syncLibrary', () => {
  it('uploads the library on a first sync, then downloads nothing while nothing changed', async () => {
    storage.set(LIBRARY_KEY, JSON.stringify([team('a')]))

    expect(await sync()).toMatchObject({ status: 'synced' })
    expect(onDrive()).toEqual(['a'])
    expect(note.checksum).toBe(checksumOf(cloud.files.get(FILE)!))

    await sync()
    expect(cloud.state.downloads).toBe(0)
  })

  it("stops without changing anything when Drive's file is not a sync file", async () => {
    storage.set(LIBRARY_KEY, JSON.stringify([team('a')]))
    const foreign = JSON.stringify({ app: 'stargazer', kind: 'saved-teams', teams: [] })
    cloud.files.set(FILE, foreign)

    expect(await sync()).toEqual({ status: 'unreadable' })
    expect(cloud.files.get(FILE)).toBe(foreign)
    expect(note).toEqual(emptyNote())
  })

  it('stops before saving to Drive when the browser cannot store the result', async () => {
    storage.set(LIBRARY_KEY, JSON.stringify([team('mine', 12)]))
    cloud.files.set(FILE, fileOf([1, team('from-drive')]))
    setItemSpy.mockImplementation(() => {
      throw new Error('quota')
    })

    expect(await sync()).toEqual({ status: 'not-saved' })
    expect(onDrive()).toEqual(['from-drive'])
    expect(note).toEqual(emptyNote())
  })

  /* The note saved before a restart describes the file that was just read.
   * Paired with the checksum of the file before it, it would pass for "nothing
   * changed" if Drive went back to that earlier file. */
  it('downloads again after a restart, even when Drive went back to an earlier file', async () => {
    storage.set(LIBRARY_KEY, JSON.stringify([team('x'), team('y', 12)]))
    await sync()
    const earlier = cloud.files.get(FILE)!

    cloud.files.set(FILE, fileOf([2, team('x', 13)]))
    cloud.state.beforeFind = [() => {}, () => cloud.files.set(FILE, earlier)]
    await sync()

    expect(useTeamLibrary().get('x')?.data).toBe(boards(13))
    const onDriveNow = parseSyncFile(cloud.files.get(FILE)!, TEAMS_SYNC)!
    expect(onDriveNow.records.find((entry) => entry.record.id === 'x')?.record.data).toBe(
      boards(13),
    )
    expect(onDrive()).toEqual(['x', 'y'])
  })

  it("gives up without saving when Drive's file keeps changing under it", async () => {
    storage.set(LIBRARY_KEY, JSON.stringify([team('mine')]))
    const others = (n: number): string => fileOf([1, team(`other-${n}`, 12 + n)])
    cloud.files.set(FILE, others(0))
    cloud.state.beforeFind = [1, 2, 3, 4].flatMap((n) => [
      () => {},
      () => cloud.files.set(FILE, others(n)),
    ])

    expect(await sync()).toEqual({ status: 'busy' })
    expect(cloud.files.get(FILE)).toBe(others(4))
  })

  /* A stored value that is missing or not a list says nothing of what the
   * library held, so its records are not ones the visitor deleted. A change
   * saved before the sync puts a list there again, and the library still has
   * to say so. */
  it("takes Drive's copy back when the stored library is unreadable as a whole", async () => {
    storage.set(LIBRARY_KEY, JSON.stringify([team('x'), team('y', 12), team('z', 13)]))
    await sync()

    for (const damaged of ['not json', undefined]) {
      if (damaged === undefined) storage.delete(LIBRARY_KEY)
      else storage.set(LIBRARY_KEY, damaged)
      setActivePinia(createPinia())
      await sync()
      expect(names()).toEqual(['x', 'y', 'z'])
      expect(onDrive()).toEqual(['x', 'y', 'z'])
    }

    storage.set(LIBRARY_KEY, 'not json')
    setActivePinia(createPinia())
    useTeamLibrary().saveAsNew('1v1', boards(14), 'new')
    await sync()
    expect(names()).toEqual(['new', 'x', 'y', 'z'])
    expect(onDrive()).toEqual(['new', 'x', 'y', 'z'])
  })

  // A sync that stops to ask has changed nothing, storage included.
  it('leaves storage as it is when it stops to ask about a big delete', async () => {
    storage.set(LIBRARY_KEY, JSON.stringify([team('x'), team('y', 12), team('z', 13)]))
    await sync()

    const stored = JSON.stringify([team('x'), team('y', 12), { ...team('z', 13), mode: '9v9' }])
    storage.set(LIBRARY_KEY, stored)
    setActivePinia(createPinia())
    cloud.files.set(
      FILE,
      serializeSyncFile(TEAMS_SYNC.kind, {
        records: [{ rev: 1, record: team('z', 13) }],
        deleted: ['x', 'y'].map((id) => ({ id, rev: 2, at: 500 })),
        unread: [],
      }),
    )

    expect(await sync()).toMatchObject({ status: 'confirm-delete', ids: ['x', 'y'] })
    expect(storage.get(LIBRARY_KEY)).toBe(stored)
  })

  it("starts over when Drive's file changed between the read and the save", async () => {
    storage.set(LIBRARY_KEY, JSON.stringify([team('mine')]))
    cloud.files.set(FILE, fileOf([1, team('a')]))
    cloud.state.beforeFind = [
      () => {},
      () => cloud.files.set(FILE, fileOf([1, team('a')], [1, team('late', 12)])),
    ]

    await sync()
    expect(names()).toEqual(['a', 'late', 'mine'])
    expect(onDrive()).toEqual(['a', 'late', 'mine'])
  })

  /* The failed save leaves the browser holding Drive's version of x beside a
   * record of its own. The note has to say x is settled, or the next change to
   * x on Drive would look like a conflict with the browser's copy. */
  it('takes a later change after a save to Drive failed, without a second copy', async () => {
    storage.set(LIBRARY_KEY, JSON.stringify([team('x')]))
    await sync()

    cloud.files.set(FILE, fileOf([2, team('x', 12)]))
    useTeamLibrary().saveAsNew('1v1', boards(13), 'mine')
    cloud.state.offline = true
    await expect(sync()).rejects.toThrow('offline')

    cloud.files.set(FILE, fileOf([3, team('x', 14)]))
    cloud.state.offline = false
    await sync()
    expect(names()).toEqual(['mine', 'x'])
    expect(useTeamLibrary().get('x')?.data).toBe(boards(14))
    expect(onDrive()).toEqual(['mine', 'x'])
  })

  // Until the marker is on Drive, the note has to keep saying the record was
  // here, or Drive's copy would come back as a new record.
  it('still carries a delete after its save to Drive failed', async () => {
    storage.set(LIBRARY_KEY, JSON.stringify([team('x'), team('y', 12), team('z', 13)]))
    await sync()

    useTeamLibrary().remove('z')
    cloud.state.offline = true
    await expect(sync()).rejects.toThrow('offline')

    cloud.state.offline = false
    await sync()
    expect(names()).toEqual(['x', 'y'])
    expect(onDrive()).toEqual(['x', 'y'])
  })
})
