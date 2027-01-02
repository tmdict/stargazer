/* The files Drive sync keeps on Drive, one per library, and the two libraries
 * as the sync sees them. The file shape is documented in
 * docs/architecture/SAVED_DATA.md. Like a backup file, a file that is not this kind
 * is rejected whole, while each entry is checked on its own. */

import { MAX_ROSTERS, rosterContentKey, validateRoster, type Roster } from '@/lib/rosters'
import { MAX_SAVED_TEAMS } from '@/lib/teams/modes'
import { validateSavedTeam, type SavedTeam } from '@/lib/teams/savedTeam'
import { savedTeamContentKey } from '@/lib/teams/transfer'
import {
  isCount,
  PAST_LIMIT,
  type DeletedMarker,
  type MergeRules,
  type RemoteLibrary,
  type SyncEntry,
  type SyncRecord,
} from './merge'

export interface SyncLibrary<T> extends MergeRules<T> {
  kind: string
  file: string
  validate: (record: unknown) => T | null
}

export const TEAMS_SYNC: SyncLibrary<SavedTeam> = {
  kind: 'saved-teams-sync',
  file: 'stargazer-teams.json',
  cap: MAX_SAVED_TEAMS,
  validate: validateSavedTeam,
  content: (team) => `${team.mode}\n${team.data}`,
  joinKey: savedTeamContentKey,
}

export const ROSTERS_SYNC: SyncLibrary<Roster> = {
  kind: 'rosters-sync',
  file: 'stargazer-rosters.json',
  cap: MAX_ROSTERS,
  validate: validateRoster,
  content: rosterContentKey,
  joinKey: rosterContentKey,
}

export const emptyRemote = <T>(): RemoteLibrary<T> => ({ records: [], deleted: [], unread: [] })

// A file may hold no `past` for an entry or a marker.
const isPast = (past: unknown): past is string[] | undefined =>
  past === undefined ||
  (Array.isArray(past) &&
    past.length <= PAST_LIMIT &&
    past.every((print) => typeof print === 'string'))

const readEntry = <T>(
  entry: unknown,
  validate: (record: unknown) => T | null,
): SyncEntry<T> | null => {
  if (typeof entry !== 'object' || entry === null) return null
  const { rev, past, record } = entry as Record<string, unknown>
  if (!isCount(rev) || !isPast(past)) return null
  // A validator may throw on a record it cannot read; that entry is unread alone.
  try {
    const valid = validate(record)
    return valid ? { rev, past, record: valid, source: entry } : null
  } catch {
    return null
  }
}

const readMarker = (marker: unknown): DeletedMarker | null => {
  if (typeof marker !== 'object' || marker === null) return null
  const { id, rev, past, at } = marker as Record<string, unknown>
  if (typeof id !== 'string' || id.length === 0 || !isCount(rev) || typeof at !== 'number') {
    return null
  }
  // A marker still deletes when its `past` cannot be read: what it was built
  // on is then unknown.
  return isPast(past) ? { id, rev, past, at } : { id, rev, at }
}

// Null when the text is not this library's sync file.
export function parseSyncFile<T extends SyncRecord>(
  raw: string,
  { kind, validate }: SyncLibrary<T>,
): RemoteLibrary<T> | null {
  let file: unknown
  try {
    file = JSON.parse(raw)
  } catch {
    return null
  }
  if (typeof file !== 'object' || file === null) return null
  const { app, kind: fileKind, records, deleted } = file as Record<string, unknown>
  if (app !== 'stargazer' || fileKind !== kind) return null
  if (!Array.isArray(records) || !Array.isArray(deleted)) return null

  const remote = emptyRemote<T>()
  for (const entry of records) {
    const read = readEntry(entry, validate)
    if (read) remote.records.push(read)
    else remote.unread.push(entry)
  }
  for (const marker of deleted) {
    const read = readMarker(marker)
    if (read) remote.deleted.push(read)
  }
  return remote
}

export function serializeSyncFile<T>(kind: string, remote: RemoteLibrary<T>): string {
  return JSON.stringify({
    app: 'stargazer',
    kind,
    records: [...remote.records.map(({ source, ...entry }) => source ?? entry), ...remote.unread],
    deleted: remote.deleted,
  })
}
