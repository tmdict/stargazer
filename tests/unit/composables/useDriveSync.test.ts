// @vitest-environment jsdom
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { ROSTERS_SYNC, serializeSyncFile, TEAMS_SYNC } from '@/lib/sync/file'
import { encodeTeamData } from '@/lib/teams/codec'
import { canonicalTeamData, type SavedTeam } from '@/lib/teams/savedTeam'
import { Team } from '@/lib/types/team'
import { useTeamLibrary } from '@/stores/teamLibrary'
import { readEnvelope, stubLocalStorage, teamsSlotKey } from '../fixtures/storage'

/* Google's side in memory. Its window answers with `account`, and a pass
 * opens the hidden folder of the account it was given for, whatever the page
 * believes, as a real pass does. */
const google = vi.hoisted(() => ({
  account: '',
  lookupFails: false,
  // How Google's window ends, when it gives no pass.
  passFailure: null as string | null,
  passRequests: 0,
  folders: new Map<string, Map<string, string>>(),
}))

vi.mock('@/utils/googleDrive', () => {
  const folderOf = (account: string): Map<string, string> => {
    if (!google.folders.has(account)) google.folders.set(account, new Map())
    return google.folders.get(account)!
  }
  class DriveError extends Error {
    constructor(readonly kind: string) {
      super(kind)
    }
  }
  return {
    DriveError,
    prepareSignIn: () => {},
    revokePass: () => Promise.resolve(),
    requestPass: () => {
      google.passRequests++
      return google.passFailure
        ? Promise.reject(new DriveError(google.passFailure))
        : Promise.resolve({ token: google.account, expiresAt: Date.now() + 3_600_000 })
    },
    driveWith: ({ token }: { token: string }) => {
      const folder = folderOf(token)
      const fileOf = (name: string) => {
        const text = folder.get(name)
        return text === undefined ? null : { id: name, checksum: `${text.length}:${text}` }
      }
      return {
        account: () =>
          google.lookupFails ? Promise.reject(new Error('lookup')) : Promise.resolve(token),
        find: (name: string) => Promise.resolve(fileOf(name)),
        download: (id: string) => Promise.resolve(folder.get(id)!),
        upload: (name: string, _id: string | null, text: string) => {
          folder.set(name, text)
          return Promise.resolve(fileOf(name)!)
        },
        remove: (name: string) => Promise.resolve(void folder.delete(name)),
      }
    },
  }
})

const team = (id: string, hex: number): SavedTeam => ({
  id,
  name: id,
  mode: '1v1',
  data: canonicalTeamData(encodeTeamData({ boards: [{ m: 'arena1', c: [[1, hex, Team.ALLY]] }] }))!,
  createdAt: 1,
  updatedAt: 1,
})

const teamsFile = (deletedId: string): string =>
  serializeSyncFile(TEAMS_SYNC.kind, {
    records: [],
    deleted: [{ id: deletedId, rev: 5, at: Date.now() }],
    unread: [],
  })

// The browser's sync record once connected, before anything has synced.
const connectedRecord = (account: string): string => {
  const empty = { checksum: '', seen: {} }
  return JSON.stringify({ account, syncedAt: 0, teams: empty, rosters: empty })
}

let storage: Map<string, string>

// Connected as the first account, with x, y and w synced to its Drive.
const connectFirst = async () => {
  storage.set(
    'stargazer.teams.saved',
    JSON.stringify([team('x', 11), team('y', 12), team('w', 13)]),
  )
  const { useDriveSync } = await import('@/composables/useDriveSync')
  const drive = useDriveSync()
  google.account = 'first@example.com'
  await drive.sync()
  return drive
}

const teamIds = (): string[] =>
  useTeamLibrary()
    .teams.map((t) => t.id)
    .sort()

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubEnv('SSR', false)
  vi.resetModules()
  storage = stubLocalStorage().storage
  setActivePinia(createPinia())
  google.folders.clear()
  google.lookupFails = false
  google.passFailure = null
  google.passRequests = 0
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('useDriveSync', () => {
  /* The notes say how each record stood on the connected account's Drive.
   * Read against another account's Drive they would take its deleted marker
   * for a newer delete of a record this browser still holds. */
  it("merges another account's Drive as a first sync when Google's window answers with it", async () => {
    const drive = await connectFirst()
    expect(drive.account.value).toBe('first@example.com')

    // The pass runs out, and the next window is answered with another account.
    await vi.advanceTimersByTimeAsync(3_600_000)
    google.account = 'second@example.com'
    google.folders.set('second@example.com', new Map([[TEAMS_SYNC.file, teamsFile('x')]]))
    await drive.sync()

    expect(drive.account.value).toBe('second@example.com')
    expect(teamIds()).toEqual(['w', 'x', 'y'])
  })

  // If this broke, only a dot that stays would show it.
  it('saves a change to Drive by itself a few seconds later', async () => {
    await connectFirst()
    const added = useTeamLibrary().saveAsNew('1v1', team('z', 14).data)!
    await vi.advanceTimersByTimeAsync(10_000)
    expect(google.folders.get('first@example.com')!.get(TEAMS_SYNC.file)).toContain(added.id)
  })

  it('keeps boards tied to a team that takes the id of the same team on Drive', async () => {
    await connectFirst()
    storage.clear()
    storage.set('stargazer.teams.saved', JSON.stringify([{ ...team('x', 11), id: 'x-here' }]))
    const slot = { data: team('x', 11).data, sourceId: 'x-here' }
    storage.set(teamsSlotKey('1v1'), JSON.stringify(slot))
    vi.resetModules()
    setActivePinia(createPinia())
    const { useDriveSync } = await import('@/composables/useDriveSync')
    await useDriveSync().sync()
    expect(readEnvelope(storage, '1v1')).toEqual({ ...slot, sourceId: 'x' })
  })

  /* A pass kept before Google has said whose it is would act on that account
   * while the page still shows, and holds notes for, the connected one. */
  it('keeps no pass whose account it could not learn', async () => {
    const drive = await connectFirst()
    await vi.advanceTimersByTimeAsync(3_600_000)

    google.account = 'second@example.com'
    const secondsFile = teamsFile('x')
    google.folders.set('second@example.com', new Map([[TEAMS_SYNC.file, secondsFile]]))
    google.lookupFails = true
    await drive.sync()
    expect(drive.account.value).toBe('first@example.com')

    google.lookupFails = false
    await drive.deleteCopy()
    expect(google.folders.get('second@example.com')!.get(TEAMS_SYNC.file)).toBe(secondsFile)
    expect(drive.account.value).toBe('first@example.com')
    expect(teamIds()).toEqual(['w', 'x', 'y'])
  })

  /* The visitor asked to delete the connected account's copy. Another tab
   * that connects another account while Google's window is open must not turn
   * that into a delete of the other account's copy. */
  it("deletes nothing when the connection changed while Google's window was open", async () => {
    const drive = await connectFirst()
    await vi.advanceTimersByTimeAsync(3_600_000)
    google.account = 'second@example.com'
    const secondsFile = teamsFile('x')
    google.folders.set('second@example.com', new Map([[TEAMS_SYNC.file, secondsFile]]))

    const deleting = drive.deleteCopy()
    storage.set('stargazer.sync', connectedRecord('second@example.com'))
    window.dispatchEvent(new StorageEvent('storage', { key: 'stargazer.sync' }))
    await deleting

    expect(google.folders.get('second@example.com')!.get(TEAMS_SYNC.file)).toBe(secondsFile)
  })

  // A team deleted in a tab opened before the first save came back at its sync.
  it('keeps a delete made in a tab that was open before the first save', async () => {
    const { useDriveSync } = await import('@/composables/useDriveSync')
    const drive = useDriveSync()
    const library = useTeamLibrary()
    vi.resetModules()
    setActivePinia(createPinia())
    await connectFirst()
    for (const key of ['stargazer.teams.saved', 'stargazer.sync']) {
      window.dispatchEvent(new StorageEvent('storage', { key }))
    }

    library.remove('x')
    await drive.sync()
    expect(library.teams.map((t) => t.id)).toEqual(['y', 'w'])
  })

  /* A button's dot speaks for the library beside it, and a page that has not
   * synced yet carries none for that alone. */
  it('dots only the buttons beside the library that changed', async () => {
    storage.set('stargazer.sync', connectedRecord('first@example.com'))
    const { useDriveSync } = await import('@/composables/useDriveSync')
    const drive = useDriveSync()
    expect(drive.needsPress.value).toEqual({ teams: false, rosters: false })

    useTeamLibrary().saveAsNew('1v1', team('x', 11).data)
    expect(drive.needsPress.value).toEqual({ teams: true, rosters: false })
  })

  /* Guards a bug seen on iPhone Safari, which opens Google's window only while
   * it handles the press: anything awaited before the pass is asked for made
   * the first press after a reload fail. */
  it("asks for Google's window before the press waits for anything", async () => {
    storage.set('stargazer.sync', connectedRecord('first@example.com'))
    const { useDriveSync } = await import('@/composables/useDriveSync')
    const syncing = useDriveSync().sync()
    expect(google.passRequests).toBe(1)
    await syncing
  })

  // A sign-in script that arrives late shows that Google can be reached again.
  it('drops a failed load once a later press finds the sign-in script arriving', async () => {
    storage.set('stargazer.sync', connectedRecord('first@example.com'))
    const { useDriveSync } = await import('@/composables/useDriveSync')
    const drive = useDriveSync()
    google.passFailure = 'unreachable'
    await drive.sync()
    expect(drive.needsPress.value).toEqual({ teams: true, rosters: true })

    google.passFailure = 'loading'
    await drive.sync()
    expect(drive.needsPress.value).toEqual({ teams: false, rosters: false })
  })

  // No roster waits here, so the roster dot comes from the stopped sync alone.
  it("dots only the buttons beside a library whose sync Drive's file stopped", async () => {
    google.folders.set('first@example.com', new Map([[ROSTERS_SYNC.file, 'not a sync file']]))
    const drive = await connectFirst()
    expect(drive.needsPress.value).toEqual({ teams: false, rosters: true })
  })
})
