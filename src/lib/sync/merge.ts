/* Drive sync's merge: one library in this browser against its copy on Drive.
 *
 * It is a three-way merge. For every record it looks at the browser's copy, at
 * Drive's entry, and at the note of how the record stood when the two last
 * agreed, so "added here" and "deleted there" can be told apart. A change on
 * one side carries across, and an edit outlives a delete. A record's name and its
 * content count apart: a rename here and an edit there both carry, two names keep
 * Drive's, and content changed on both sides keeps both versions, this browser's
 * as a new record.
 *
 * Drive has no "save only if unchanged", so another device can overwrite the
 * file between this browser's read and its save. Three rules make that safe.
 * A record missing from Drive is never read as deleted: only a marker deletes.
 * Each entry carries an edit count, which orders versions without any clock.
 * The same count over different content can only be two separate edits, so it
 * is settled as a conflict. And each entry lists the versions it was built on,
 * so a later version built on another device's edit is told from one built on
 * this browser's.
 *
 * Nothing here knows about Google, storage or the page. */

import { suffixedName } from '@/lib/names'

export interface SyncRecord {
  id: string
  name: string
}

/* `past[i]` is the content fingerprint of the version this one was built on at
 * edit count `rev - 1 - i`, or '' where that version was a delete. The list
 * may stop short, and a count it does not reach is unknown. */
export interface SyncEntry<T> {
  rev: number
  past?: string[]
  record: T
  // The entry as Drive holds it, on one that was read from a file. An entry no
  // sync rewrites goes back as it came, so whatever this browser's reading
  // dropped from the record stays on Drive for a browser that knows it.
  source?: unknown
}

export interface DeletedMarker {
  id: string
  rev: number
  past?: string[]
  at: number
}

export const PAST_LIMIT = 16

export interface RemoteLibrary<T> {
  records: SyncEntry<T>[]
  deleted: DeletedMarker[]
  // Entries this browser cannot read. They go back to Drive as they came.
  unread: unknown[]
}

// Per record id: its edit count, and fingerprints of its content and its name.
export type Seen = Record<string, [rev: number, content: string, name: string]>

export interface MergeRules<T> {
  cap: number
  // Equal text for equal content, compared exactly.
  content: (record: T) => string
  // Equal text for records that count as the same when their names match too.
  joinKey: (record: T) => string
}

export interface MergeInput<T> {
  local: readonly T[]
  seen: Seen
  remote: RemoteLibrary<T>
  now: number
  // The answer once a sync that would delete more than half of the library has
  // asked, with the records the question was about. Deleting more than half
  // with any record outside them stops with `confirm-delete` again.
  bigDelete?: DeleteAnswer
  // Records this sync already deleted here, when it had to start over. They
  // count toward "more than half" as if the library still held them.
  removedBefore?: number
}

export interface DeleteAnswer {
  choice: 'apply' | 'keep'
  ids: readonly string[]
}

export interface MergeChanges {
  added: number
  updated: number
  removed: number
  conflicts: number
}

export interface Merged<T> {
  status: 'merged'
  records: T[]
  remote: RemoteLibrary<T>
  remoteChanged: boolean
  // The note once Drive holds `remote`.
  seen: Seen
  // The note while Drive still holds the file that was read: for a record whose
  // entry this merge wrote, its earlier note stands, so a save to Drive that
  // never lands is simply worked out again.
  settled: Seen
  // Ids of records here that gave way to the same record on Drive, each with
  // the id it goes on under.
  joined: Map<string, string>
  changes: MergeChanges
}

export type MergeOutcome<T> =
  | Merged<T>
  | { status: 'over-limit'; excess: number }
  // `ids` are the records the sync would delete here.
  | { status: 'confirm-delete'; count: number; ids: string[] }

const MARKER_LIFETIME_MS = 365 * 24 * 60 * 60 * 1000
// Ends the name of the second version, where both are kept.
export const OTHER_VERSION = ' (other version)'

// An edit count that still counts up exactly.
export const isCount = (value: unknown): value is number =>
  Number.isSafeInteger(value) && (value as number) >= 1 && (value as number) < 2 ** 52

// FNV-1a over UTF-16 units, as eight hex digits.
function fingerprint(text: string): string {
  let hash = 0x811c9dc5
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193)
  return (hash >>> 0).toString(16).padStart(8, '0')
}

const unreadId = (entry: unknown): string | null => {
  const id = (entry as { record?: { id?: unknown } } | null)?.record?.id
  return typeof id === 'string' ? id : null
}

/* What was added, changed or deleted here since the note: how many records, and
 * a signature that differs whenever that set or any record in it does. At a
 * count of zero only Drive can hold news. */
export function pendingState<T extends SyncRecord>(
  local: readonly T[],
  seen: Seen,
  content: (record: T) => string,
): { count: number; signature: string } {
  // A map, since a record id may be the name of something every object inherits.
  const notes = new Map(Object.entries(seen))
  const parts: string[] = []
  for (const record of local) {
    const note = notes.get(record.id)
    const contentPrint = fingerprint(content(record))
    const namePrint = fingerprint(record.name)
    if (!note || note[1] !== contentPrint || note[2] !== namePrint) {
      parts.push(`${record.id}:${contentPrint}:${namePrint}`)
    }
    notes.delete(record.id)
  }
  for (const id of notes.keys()) parts.push(`-${id}`)
  return { count: parts.length, signature: parts.join('|') }
}

export function mergeLibrary<T extends SyncRecord>(
  { local: stored, seen, remote, now, bigDelete, removedBefore = 0 }: MergeInput<T>,
  { cap, content, joinKey }: MergeRules<T>,
): MergeOutcome<T> {
  const notes = new Map(Object.entries(seen))
  const unreadIds = new Set(remote.unread.map(unreadId).filter((id) => id !== null))

  const records: T[] = []
  const nextNotes = new Map<string, Seen[string]>()
  const joined = new Map<string, string>()
  const changes: MergeChanges = { added: 0, updated: 0, removed: 0, conflicts: 0 }
  // Ids whose entry or marker this merge writes.
  const written = new Set<string>()
  // Ids the visitor chose to keep when asked about a big delete.
  const chosen = new Set<string>()
  let dropped = false

  // Two records under one id would merge as one and lose the other, so a
  // repeat takes a new id and goes on as a record of its own.
  const localById = new Map<string, T>()
  for (const record of stored) {
    const id = localById.has(record.id) ? crypto.randomUUID() : record.id
    localById.set(id, id === record.id ? record : { ...record, id })
  }

  const entries = new Map<string, SyncEntry<T>>()
  for (const entry of remote.records) {
    const known = entries.get(entry.record.id)
    if (!known || entry.rev > known.rev) {
      entries.set(entry.record.id, entry)
    } else if (entry.rev === known.rev && content(entry.record) !== content(known.record)) {
      const id = crypto.randomUUID()
      entries.set(id, { rev: 1, record: { ...entry.record, id } })
      written.add(id)
    }
  }
  const markers = new Map<string, DeletedMarker>()
  for (const marker of remote.deleted) {
    // A marker past its lifetime deletes nothing any more.
    if (now - marker.at > MARKER_LIFETIME_MS) {
      dropped = true
      continue
    }
    const known = markers.get(marker.id)
    if (!known || marker.rev > known.rev) markers.set(marker.id, marker)
  }
  // An entry and a marker for one id: the later count stands, and an edit beats
  // a delete at the same count.
  for (const [id, marker] of markers) {
    const entry = entries.get(id)
    if (!entry) continue
    if (marker.rev > entry.rev) entries.delete(id)
    else markers.delete(id)
  }

  const pastOf = (latest: string, earlier: readonly string[] | undefined): string[] =>
    [latest, ...(earlier ?? [])].slice(0, PAST_LIMIT)
  // Whether the version `note` describes is one `version` was built on.
  const builtOn = (
    version: { rev: number; past?: string[] },
    note: Seen[string],
  ): boolean | 'unknown' => {
    const print = version.past?.[version.rev - note[0] - 1]
    return print === undefined ? 'unknown' : print === note[1]
  }

  const noteOf = (rev: number, record: T): Seen[string] => [
    rev,
    fingerprint(content(record)),
    fingerprint(record.name),
  ]
  const differs = (record: T, note: Seen[string]): boolean =>
    note[1] !== fingerprint(content(record)) || note[2] !== fingerprint(record.name)

  const keep = (record: T, rev: number): void => {
    records.push(record)
    nextNotes.set(record.id, noteOf(rev, record))
  }
  const upload = (record: T, rev: number, past: string[]): void => {
    keep(record, rev)
    entries.set(record.id, { rev, past, record })
    markers.delete(record.id)
    written.add(record.id)
  }
  const mark = (id: string, rev: number, past: string[]): void => {
    entries.delete(id)
    markers.set(id, { id, rev, past, at: now })
    written.add(id)
  }
  const restore = (record: T, marker: DeletedMarker): void =>
    upload(record, marker.rev + 1, pastOf('', marker.past))

  // Drive records this browser has never held. A record here that was never
  // synced and matches one of them is the same record saved on two devices.
  const arrivals = new Map<string, SyncEntry<T>[]>()
  for (const entry of entries.values()) {
    const { id, name } = entry.record
    if (localById.has(id) || notes.has(id) || unreadIds.has(id)) continue
    arrivals.set(name, [...(arrivals.get(name) ?? []), entry])
  }
  const joinedTo = new Set<string>()
  const arrivalFor = (record: T): SyncEntry<T> | undefined =>
    arrivals
      .get(record.name)
      ?.find((entry) => !joinedTo.has(entry.record.id) && joinKey(entry.record) === joinKey(record))

  const reconcile = (mine: T, theirs: SyncEntry<T>, note: Seen[string] | undefined): void => {
    const mineText = content(mine)
    const theirText = content(theirs.record)
    const contentHere = !note || note[1] !== fingerprint(mineText)
    const contentThere = !note || note[1] !== fingerprint(theirText)
    const nameThere = !note || note[2] !== fingerprint(theirs.record.name)
    // At the noted count, different content on Drive is another device's own
    // edit of the version before, not a later one, so neither replaces the other.
    const diverged = !!note && theirs.rev === note[0]
    // A later version that was not built on this browser's is an edit made
    // beside it: another device saved over this browser's entry and went on.
    const beside = !!note && theirs.rev > note[0] && builtOn(theirs, note) === false
    // A name changed on both sides takes Drive's.
    const name = nameThere ? theirs.record.name : mine.name

    const conflict = contentThere && (contentHere || diverged || beside) && mineText !== theirText
    const merged: T = { ...(contentThere ? theirs.record : mine), name }
    if (content(merged) !== mineText || name !== mine.name) changes.updated++
    if (content(merged) === theirText && name === theirs.record.name) keep(merged, theirs.rev)
    else upload(merged, theirs.rev + 1, pastOf(fingerprint(theirText), theirs.past))

    if (conflict) {
      changes.conflicts++
      const copy = {
        ...mine,
        id: crypto.randomUUID(),
        name: suffixedName(mine.name, OTHER_VERSION),
      }
      upload(copy, 1, [])
    }
  }

  // Records Drive deleted that are unchanged here, held back for the size check.
  const doomed: { record: T; marker: DeletedMarker }[] = []

  for (const id of new Set([...localById.keys(), ...notes.keys(), ...entries.keys()])) {
    const mine = localById.get(id)
    const note = notes.get(id)
    if (unreadIds.has(id)) {
      if (mine) records.push(mine)
      if (note) nextNotes.set(id, note)
      continue
    }

    let theirs = entries.get(id)
    let marker = markers.get(id)
    if (note) {
      // Older than the note: another device saved over the file. This
      // browser's version goes up again.
      if (theirs && theirs.rev < note[0]) {
        entries.delete(id)
        theirs = undefined
        dropped = true
      }
      if (marker && marker.rev <= note[0]) {
        markers.delete(id)
        marker = undefined
        dropped = true
      }
    }

    if (!mine) {
      if (!note) {
        if (theirs) {
          keep(theirs.record, theirs.rev)
          if (!joinedTo.has(id)) changes.added++
        }
      } else if (theirs && differs(theirs.record, note)) {
        // Deleted here, edited there: the edit stands.
        keep(theirs.record, theirs.rev)
        changes.added++
      } else if (theirs) {
        mark(id, theirs.rev + 1, pastOf(fingerprint(content(theirs.record)), theirs.past))
      } else if (!marker) {
        mark(id, note[0] + 1, [note[1]])
      }
      continue
    }

    if (theirs) {
      reconcile(mine, theirs, note)
    } else if (marker) {
      // A delete of a version that was not built on this browser's leaves
      // this browser's version standing, like an edit made beside it.
      if (note && !differs(mine, note) && builtOn(marker, note) !== false) {
        doomed.push({ record: mine, marker })
      } else {
        restore(mine, marker)
      }
    } else if (note) {
      // Drive lost the entry. What it was built on went with it.
      if (differs(mine, note)) upload(mine, note[0] + 1, [note[1]])
      else upload(mine, note[0], [])
    } else {
      const arrival = arrivalFor(mine)
      if (arrival) {
        joinedTo.add(arrival.record.id)
        joined.set(id, arrival.record.id)
      } else {
        upload(mine, 1, [])
      }
    }
  }

  // An answer covers the records it was asked about and no others.
  const answered = new Set(bigDelete?.ids)
  if (
    doomed.length + removedBefore > (localById.size + removedBefore) / 2 &&
    doomed.some(({ record }) => !answered.has(record.id))
  ) {
    return {
      status: 'confirm-delete',
      count: doomed.length,
      ids: doomed.map(({ record }) => record.id),
    }
  }
  for (const { record, marker } of doomed) {
    if (bigDelete?.choice === 'keep' && answered.has(record.id)) {
      restore(record, marker)
      chosen.add(record.id)
    } else {
      changes.removed++
    }
  }

  if (records.length > cap) return { status: 'over-limit', excess: records.length - cap }

  // A record the visitor chose to keep stands without a note until its entry
  // is on Drive. Under its earlier note a later sync would find it unchanged
  // beside Drive's marker, and delete it after all.
  const settled = new Map<string, Seen[string]>()
  for (const id of new Set([...notes.keys(), ...nextNotes.keys()])) {
    if (chosen.has(id)) continue
    const standing = written.has(id) ? notes.get(id) : nextNotes.get(id)
    if (standing) settled.set(id, standing)
  }

  return {
    status: 'merged',
    records,
    remote: {
      records: [...entries.values()],
      deleted: [...markers.values()],
      unread: remote.unread,
    },
    remoteChanged: written.size > 0 || dropped,
    seen: Object.fromEntries(nextNotes),
    settled: Object.fromEntries(settled),
    joined,
    changes,
  }
}
