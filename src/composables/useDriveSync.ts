/* Drive sync on the page: the connection, Google's access pass, when a sync
 * runs, and what the visitor is told. Every Drive button and the Data popup's
 * card share the one state made here.
 *
 * A pass comes only from a press and lasts about an hour, so a sync runs on a
 * press, and by itself only while a pass is held: a few seconds after a saved
 * team or roster changes, and when the tab comes back into view. One tab syncs
 * at a time, and the others follow through storage. A sync that the visitor did
 * not press stays quiet when it fails. The button's dot and the card say so. */

import { computed, effectScope, ref, watch } from 'vue'

import { useDataPopup } from '@/composables/useDataPopup'
import { followSavedTeam } from '@/composables/useGridPersistence'
import { useToast } from '@/composables/useToast'
import { useRelativeTime } from '@/composables/useUpdatedLabel'
import { ROSTERS_SYNC, TEAMS_SYNC, type SyncLibrary } from '@/lib/sync/file'
import {
  pendingState,
  type DeleteAnswer,
  type MergeChanges,
  type SyncRecord,
} from '@/lib/sync/merge'
import { emptyNote, syncLibrary, type LibraryPort } from '@/lib/sync/run'
import { useI18nStore } from '@/stores/i18n'
import { useRosters } from '@/stores/rosters'
import { useTeamLibrary } from '@/stores/teamLibrary'
import {
  DriveError,
  driveWith,
  prepareSignIn,
  requestPass,
  revokePass,
  type DrivePass,
} from '@/utils/googleDrive'
import {
  clearSyncState,
  readSyncState,
  watchSyncState,
  writeSyncState,
  type SyncState,
} from '@/utils/syncRecord'

export type LibraryKey = 'teams' | 'rosters'

// `library` is the one library a problem stopped. Without it the problem stops
// every sync.
type DriveProblem =
  | {
      kind: 'unreachable' | 'blocked' | 'refused' | 'unreadable' | 'full' | 'failed' | 'not-stored'
      library?: LibraryKey
    }
  | { kind: 'over-limit'; library: LibraryKey; total: number; limit: number; excess: number }

// A sync that would delete more than half of a library, waiting for an answer.
interface DeleteQuestion {
  library: LibraryKey
  count: number
  ids: string[]
}

interface LibraryDeleteAnswer extends DeleteAnswer {
  library: LibraryKey
}

// A pass, and the Google account it was given for.
interface HeldPass {
  granted: DrivePass
  account: string
}

// The browser could not store the sync record.
class NotStored extends Error {}
// Another tab disconnected, or connected another account, while a sync ran.
class Superseded extends Error {}

const TAB_LOCK = 'stargazer.sync'
const AUTO_SYNC_DELAY_MS = 3000
// A pass is dropped this long before Google ends it, so no sync starts on one
// that runs out halfway.
const PASS_MARGIN_MS = 60_000
const CLOCK_TICK_MS = 60_000

function createDriveSync() {
  const i18n = useI18nStore()
  const { open: openDataPopup } = useDataPopup()
  const library = useTeamLibrary()
  const rosters = useRosters()
  const toast = useToast()
  const relativeTime = useRelativeTime()

  // A site build renders pages too, where there is no storage, tab or timer.
  const inBrowser = !import.meta.env.SSR

  const connection = ref<SyncState | null>(inBrowser ? readSyncState() : null)
  const held = ref<HeldPass | null>(null)
  const syncing = ref(false)
  const problem = ref<DriveProblem | null>(null)
  const deleteQuestion = ref<DeleteQuestion | null>(null)
  // Set by a press that asks for the Data popup's Drive card, until the popup
  // has shown it.
  const cardWanted = ref(false)
  // Ticks so that "last synced 5 minutes ago" keeps up with the time.
  const clock = ref(Date.now())

  const teamsPort: LibraryPort<(typeof library.teams)[number]> = {
    records: () => library.teams,
    applySync: (merge) => {
      const earlier = [...library.teams]
      const outcome = library.applySync(merge)
      for (const before of earlier) {
        const after = library.get(before.id)
        if (after) followSavedTeam(before, after)
      }
      return outcome
    },
    persisted: () => library.persisted,
  }
  const rostersPort: LibraryPort<(typeof rosters.rosters)[number]> = {
    records: () => rosters.rosters,
    applySync: rosters.applySync,
    persisted: () => rosters.persisted,
  }

  /* A pass counts only for the account it was given for. The connection can
   * change under it, when another tab connects another account, and a pass
   * used against notes taken for another account would merge the wrong Drive.
   * The time is read too, because `passTimer` stands still while the computer
   * sleeps. */
  const livePass = (): HeldPass | null => {
    const pass = held.value
    if (!pass || pass.account !== connection.value?.account) return null
    return pass.granted.expiresAt - PASS_MARGIN_MS > Date.now() ? pass : null
  }

  const pending = computed(() => {
    const state = connection.value
    if (!state) return { teams: 0, rosters: 0, count: 0, signature: '' }
    const teams = pendingState(library.teams, state.teams.seen, TEAMS_SYNC.content)
    const rosterList = pendingState(rosters.rosters, state.rosters.seen, ROSTERS_SYNC.content)
    return {
      teams: teams.count,
      rosters: rosterList.count,
      count: teams.count + rosterList.count,
      signature: `${teams.signature}#${rosterList.signature}`,
    }
  })

  /* Whether a Drive button beside each library carries the dot: the library
   * holds changes Drive does not, or a problem or a question stopped its sync.
   * A problem that stops every sync shows on every button. A page that has not
   * synced yet carries none for that alone. */
  const needsPress = computed((): Record<LibraryKey, boolean> => {
    const beside = (key: LibraryKey): boolean => {
      if (syncing.value) return false
      const found = problem.value
      if (found && (!found.library || found.library === key)) return true
      return deleteQuestion.value?.library === key || pending.value[key] > 0
    }
    return { teams: beside('teams'), rosters: beside('rosters') }
  })

  const problemText = (found: DriveProblem): string => {
    if (found.kind === 'over-limit') {
      return i18n.t(`app.drive-${found.library}-over-limit`, {
        n: found.total,
        limit: found.limit,
        m: found.excess,
      })
    }
    if (found.kind === 'not-stored') {
      return i18n.t(found.library === 'rosters' ? 'app.rosters-not-stored' : 'app.team-not-stored')
    }
    return i18n.t(
      {
        unreachable: 'app.drive-unreachable',
        blocked: 'app.drive-popup-blocked',
        refused: 'app.drive-signin-unfinished',
        unreadable: 'app.drive-unreadable',
        full: 'app.drive-full',
        failed: 'app.drive-failed',
      }[found.kind],
    )
  }

  const deleteAsk = computed((): string => {
    const asked = deleteQuestion.value
    return asked ? i18n.t(`app.drive-${asked.library}-delete-ask`, { n: asked.count }) : ''
  })

  // How things stand, in a line. Empty while only the delete question is open.
  const statusText = computed((): string => {
    if (syncing.value) return i18n.t('app.drive-syncing')
    if (problem.value) return problemText(problem.value)
    if (deleteQuestion.value) return ''
    const state = connection.value
    if (!state) return i18n.t('app.not-connected')
    const { count } = pending.value
    if (count === 1) return i18n.t('app.drive-change-waiting')
    if (count > 1) return i18n.t('app.drive-changes-waiting', { n: count })
    if (!livePass()) return i18n.t('app.drive-not-synced-yet')
    void clock.value
    return i18n.t('app.drive-up-to-date', { time: relativeTime(state.syncedAt) })
  })

  let passTimer: ReturnType<typeof setTimeout> | undefined
  const hold = (pass: HeldPass | null): void => {
    clearTimeout(passTimer)
    held.value = pass
    if (pass) {
      passTimer = setTimeout(() => hold(null), pass.granted.expiresAt - Date.now() - PASS_MARGIN_MS)
    }
  }

  const forget = (): void => {
    connection.value = null
    problem.value = null
    deleteQuestion.value = null
    hold(null)
  }

  const fail = (error: unknown, announce: boolean): void => {
    if (error instanceof Superseded) return
    if (error instanceof NotStored) {
      problem.value = { kind: 'not-stored' }
    } else {
      const kind = error instanceof DriveError ? error.kind : 'failed'
      if (kind === 'closed') return
      // Not kept as a problem: the next press finds the script loaded. Its
      // arrival also settles a failed load from an earlier press.
      if (kind === 'loading') {
        if (problem.value?.kind === 'unreachable') problem.value = null
        if (announce) toast.error(i18n.t('app.drive-still-loading'), 6000)
        return
      }
      if (kind === 'expired') {
        hold(null)
        if (announce) toast.error(i18n.t('app.drive-signin-ended'), 6000)
        return
      }
      if (!(error instanceof DriveError)) console.error('Drive sync failed:', error)
      problem.value = { kind }
    }
    if (announce) toast.error(problemText(problem.value), 6000)
  }

  /* Google's window, when no pass is held. It has to be the first thing a
   * press does, or the browser blocks it. The visitor can answer it with
   * another account than the connected one, so the pass is held only once
   * Google has said whose it is. */
  const obtainPass = async (): Promise<HeldPass> => {
    const live = livePass()
    if (live) return live
    const granted = await requestPass(connection.value?.account)
    return { granted, account: await driveWith(granted).account() }
  }

  /* A sync's pass. Another account's Drive must not be merged with notes
   * taken against this one's, so a new account starts with none, which makes
   * its sync a first one. */
  const passForSync = async (): Promise<HeldPass> => {
    const pass = await obtainPass()
    if (connection.value?.account !== pass.account) {
      const fresh: SyncState = {
        account: pass.account,
        syncedAt: 0,
        teams: emptyNote(),
        rosters: emptyNote(),
      }
      if (!writeSyncState(fresh)) throw new NotStored()
      connection.value = fresh
      problem.value = null
      deleteQuestion.value = null
    }
    hold(pass)
    return pass
  }

  const openCard = (): void => {
    cardWanted.value = true
    openDataPopup()
  }

  const run = async (
    { granted, account }: HeldPass,
    announce: boolean,
    answer?: LibraryDeleteAnswer,
  ): Promise<void> => {
    problem.value = null
    deleteQuestion.value = null
    // Another tab may have synced since, and holds newer notes.
    const stored = readSyncState()
    let state = stored?.account === account ? stored : connection.value
    if (state?.account !== account) return
    connection.value = state

    const drive = driveWith(granted)
    const totals: MergeChanges = { added: 0, updated: 0, removed: 0, conflicts: 0 }
    let complete = true

    // The sync goes on only while this tab is still connected as it was when
    // it began: nothing of another account's Drive is merged in, and the record
    // is not written. A write that fails ends the sync too.
    const stillConnected = (): void => {
      if (connection.value?.account !== account) throw new Superseded()
    }
    const save = (next: SyncState): void => {
      stillConnected()
      if (!writeSyncState(next)) throw new NotStored()
      state = next
      connection.value = next
    }

    const syncOne = async <T extends SyncRecord>(
      key: LibraryKey,
      kind: SyncLibrary<T>,
      port: LibraryPort<T>,
    ): Promise<void> => {
      const outcome = await syncLibrary(kind, {
        drive,
        library: {
          ...port,
          applySync: (merge) => {
            stillConnected()
            return port.applySync(merge)
          },
        },
        note: state![key],
        saveNote: (note) => save({ ...state!, [key]: note }),
        now: Date.now(),
        bigDelete: answer?.library === key ? answer : undefined,
      })
      if (outcome.status === 'synced') {
        for (const change of Object.keys(totals) as (keyof MergeChanges)[]) {
          totals[change] += outcome.changes[change]
        }
        return
      }
      complete = false
      if (outcome.status === 'confirm-delete') {
        deleteQuestion.value ??= { library: key, count: outcome.count, ids: outcome.ids }
      } else if (outcome.status === 'over-limit') {
        problem.value = {
          kind: 'over-limit',
          library: key,
          total: kind.cap + outcome.excess,
          limit: kind.cap,
          excess: outcome.excess,
        }
      } else if (outcome.status === 'not-saved') {
        problem.value = { kind: 'not-stored', library: key }
      } else {
        problem.value = {
          kind: outcome.status === 'unreadable' ? 'unreadable' : 'failed',
          library: key,
        }
      }
    }

    await syncOne('teams', TEAMS_SYNC, teamsPort)
    await syncOne('rosters', ROSTERS_SYNC, rostersPort)
    if (complete) save({ ...state, syncedAt: Date.now() })

    // Only a pressed sync opens the card. One that ran by itself leaves the
    // question there, under the button's dot.
    if (deleteQuestion.value && announce) openCard()
    if (problem.value) {
      if (announce) toast.error(problemText(problem.value), 6000)
      return
    }
    if (!complete) return
    const changedHere = totals.added + totals.updated + totals.removed > 0
    if (changedHere) toast.success(i18n.t('app.drive-synced-changes', { ...totals }))
    else if (announce) toast.success(i18n.t('app.drive-synced'))
    if (totals.conflicts > 0) {
      toast.show(
        totals.conflicts === 1
          ? i18n.t('app.drive-conflict')
          : i18n.t('app.drive-conflicts', { n: totals.conflicts }),
        'info',
        8000,
      )
    }
  }

  // One tab talks to Drive at a time. A sync that finds another tab at it
  // leaves it to that tab and follows through storage; `wait` queues instead.
  const oneTab = (task: () => Promise<void>, wait = false): Promise<void> =>
    'locks' in navigator
      ? navigator.locks.request(TAB_LOCK, { ifAvailable: !wait }, (lock) =>
          lock ? task() : undefined,
        )
      : task()

  let autoTimer: ReturnType<typeof setTimeout> | undefined
  // A change made while a sync was running, which that sync may have missed.
  let changedMeanwhile = false

  const start = async (
    getPass: () => Promise<HeldPass>,
    announce: boolean,
    answer?: LibraryDeleteAnswer,
  ): Promise<void> => {
    if (syncing.value) return
    syncing.value = true
    try {
      const pass = await getPass()
      await oneTab(() => run(pass, announce, answer))
    } catch (error) {
      fail(error, announce)
    } finally {
      syncing.value = false
      if (changedMeanwhile) {
        changedMeanwhile = false
        scheduleAutoSync()
      }
    }
  }

  const autoSync = (): void => {
    const live = livePass()
    if (live) void start(() => Promise.resolve(live), false)
  }

  const scheduleAutoSync = (): void => {
    clearTimeout(autoTimer)
    autoTimer = setTimeout(autoSync, AUTO_SYNC_DELAY_MS)
  }

  // Connects on the first press and syncs on every one after.
  const sync = (answer?: LibraryDeleteAnswer): Promise<void> => start(passForSync, true, answer)

  const answerDelete = (choice: DeleteAnswer['choice']): void => {
    const asked = deleteQuestion.value
    if (asked) void sync({ library: asked.library, choice, ids: asked.ids })
  }

  // Forgets the connection. The libraries and Drive's copy stay.
  const disconnect = (): void => {
    clearSyncState()
    forget()
  }

  // Deletes both files on Drive, withdraws the site's access at Google and
  // disconnects.
  const deleteCopy = async (): Promise<void> => {
    if (syncing.value) return
    syncing.value = true
    const asked = connection.value?.account
    try {
      const { granted, account } = await obtainPass()
      // The visitor asked to delete the connected account's copy. Google's
      // window answered with another account, or another tab connecting one
      // meanwhile, leaves a copy that was not asked about, and nothing is done.
      if (account !== asked) return
      await oneTab(async () => {
        if (connection.value?.account !== asked) return
        const drive = driveWith(granted)
        await drive.remove(TEAMS_SYNC.file)
        await drive.remove(ROSTERS_SYNC.file)
        await revokePass(granted)
        disconnect()
      }, true)
    } catch (error) {
      // No pass is kept, or the next automatic sync would put back what was
      // deleted before the failure.
      hold(null)
      fail(error, true)
    } finally {
      syncing.value = false
    }
  }

  // A Drive button's press: the card while not connected, a sync after.
  const press = (): void => {
    if (connection.value) void sync()
    else openCard()
  }

  // Called when a control that may open Google's window shows, from watchers
  // that also run in the site build.
  const prepare = (): void => {
    if (inBrowser && !livePass() && connection.value) prepareSignIn()
  }

  if (inBrowser) {
    watchSyncState(() => {
      const stored = readSyncState()
      if (!stored) return forget()
      // Another tab finished a sync, so what went wrong or was asked here is
      // settled, and the stored libraries stand as its notes say.
      if (stored.syncedAt > (connection.value?.syncedAt ?? 0)) {
        problem.value = null
        deleteQuestion.value = null
        library.syncedElsewhere()
        rosters.syncedElsewhere()
      }
      connection.value = stored
    })
    /* The signature, not the count: a second edit to a record that is already
     * waiting leaves the count as it was. A sync that changes nothing leaves
     * the signature as it was, so a failing sync does not start itself again. */
    watch(
      () => pending.value.signature,
      () => {
        if (pending.value.count === 0 || !livePass()) return
        if (syncing.value) changedMeanwhile = true
        else scheduleAutoSync()
      },
    )
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') autoSync()
    })
    setInterval(() => {
      clock.value = Date.now()
    }, CLOCK_TICK_MS)
  }

  return {
    account: computed(() => connection.value?.account ?? null),
    syncing,
    needsPress,
    statusText,
    deleteAsk,
    // What a Drive button shows on hover: what it does, then how things stand.
    tip: computed(() => `${i18n.t('app.drive-sync-tip')} ${statusText.value || deleteAsk.value}`),
    deleteQuestion,
    cardWanted,
    press,
    prepare,
    sync,
    answerDelete,
    disconnect,
    deleteCopy,
  }
}

let shared: ReturnType<typeof createDriveSync> | undefined

// One per page. A site build renders many pages in one process, each with
// stores of its own, so nothing is kept there.
export function useDriveSync(): ReturnType<typeof createDriveSync> {
  const sync = shared ?? effectScope(true).run(createDriveSync)!
  if (!import.meta.env.SSR) shared = sync
  return sync
}
