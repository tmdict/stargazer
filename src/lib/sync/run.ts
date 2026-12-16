/* One sync of one library: look up Drive's file, download it when it or the
 * library changed, merge, save the result in the browser, save the file back
 * when Drive needs it, and hand over the new note.
 *
 * The browser is saved before Drive, and the note is handed over after each of
 * the two, so a sync cut short anywhere leaves a state the next one works out
 * again without losing or doubling a record. */

import { emptyRemote, parseSyncFile, serializeSyncFile, type SyncLibrary } from './file'
import {
  mergeLibrary,
  pendingState,
  type DeleteAnswer,
  type MergeChanges,
  type MergeOutcome,
  type Seen,
  type SyncRecord,
} from './merge'

// How a library stood when the browser and Drive last agreed.
export interface LibraryNote {
  // Drive's checksum of the library's file at the last sync, empty before one.
  checksum: string
  seen: Seen
}

export const emptyNote = (): LibraryNote => ({ checksum: '', seen: {} })

export interface DriveFile {
  id: string
  checksum: string
}

export interface DriveFiles {
  find(name: string): Promise<DriveFile | null>
  download(id: string): Promise<string>
  // Creates the file when `id` is null.
  upload(name: string, id: string | null, text: string): Promise<DriveFile>
}

export interface LibraryPort<T> {
  records(): readonly T[]
  /* Runs `merge` on the stored records, stores the records of a `merged`
   * outcome, and returns the outcome. `unreadable` says the stored value was
   * missing or not a list. */
  applySync(merge: (current: readonly T[], unreadable: boolean) => MergeOutcome<T>): MergeOutcome<T>
  // Whether the last change reached storage.
  persisted(): boolean
}

export type SyncOutcome =
  | { status: 'synced'; changes: MergeChanges }
  | { status: 'over-limit'; excess: number }
  | { status: 'confirm-delete'; count: number; ids: string[] }
  // Drive's file is not this library's sync file.
  | { status: 'unreadable' }
  // The browser could not store the result.
  | { status: 'not-saved' }
  // Drive's file kept changing under the sync, which gave up without saving to it.
  | { status: 'busy' }

export interface SyncRun<T> {
  drive: DriveFiles
  library: LibraryPort<T>
  note: LibraryNote
  // Stores the note. Called whenever the browser and Drive agree on more.
  saveNote: (note: LibraryNote) => void
  now: number
  bigDelete?: DeleteAnswer
}

const NO_CHANGES: MergeChanges = { added: 0, updated: 0, removed: 0, conflicts: 0 }

// Drive cannot refuse a save over a file that changed since it was read, so the
// file is looked up again just before saving and the sync starts over when it
// changed. After this many restarts it gives up, and the next sync carries on
// from the note.
const MAX_RESTARTS = 3

export async function syncLibrary<T extends SyncRecord>(
  library: SyncLibrary<T>,
  { drive, library: port, note: startNote, saveNote, now, bigDelete }: SyncRun<T>,
): Promise<SyncOutcome> {
  let note = startNote
  const changes = { ...NO_CHANGES }

  for (let restarts = 0; ; restarts++) {
    const file = await drive.find(library.file)
    // With no file there is nothing to download, and whatever the note holds
    // has to go up again, so only a file the note agrees with ends the sync.
    if (
      file &&
      note.checksum !== '' &&
      file.checksum === note.checksum &&
      !pendingState(port.records(), note.seen, library.content).count
    ) {
      return { status: 'synced', changes }
    }

    const remote = file ? parseSyncFile(await drive.download(file.id), library) : emptyRemote<T>()
    if (!remote) return { status: 'unreadable' }

    const seen = note.seen
    // An unreadable stored library says nothing of what it held, so the
    // records the note names are not ones the visitor deleted. Without the
    // note the sync combines both sides like a first one, and deletes nothing.
    const merged = port.applySync((current, unreadable) =>
      mergeLibrary(
        {
          local: current,
          seen: unreadable ? {} : seen,
          remote,
          now,
          bigDelete,
          removedBefore: changes.removed,
        },
        library,
      ),
    )
    if (merged.status !== 'merged') return merged
    if (!port.persisted()) return { status: 'not-saved' }

    for (const key of Object.keys(changes) as (keyof MergeChanges)[]) {
      changes[key] += merged.changes[key]
    }

    // No checksum stands for a file the note does not fully describe: one with
    // entries this browser could not read, or one a save has yet to reach. The
    // next sync then downloads it whatever its checksum.
    if (!merged.remoteChanged) {
      const checksum = file && remote.unread.length === 0 ? file.checksum : ''
      saveNote({ checksum, seen: merged.seen })
      return { status: 'synced', changes }
    }

    note = { checksum: '', seen: merged.settled }
    saveNote(note)

    const latest = await drive.find(library.file)
    if ((latest?.checksum ?? '') !== (file?.checksum ?? '')) {
      if (restarts < MAX_RESTARTS) continue
      return { status: 'busy' }
    }

    const uploaded = await drive.upload(
      library.file,
      latest?.id ?? null,
      serializeSyncFile(library.kind, merged.remote),
    )
    saveNote({
      checksum: remote.unread.length === 0 ? uploaded.checksum : '',
      seen: merged.seen,
    })
    return { status: 'synced', changes }
  }
}
