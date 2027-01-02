/* The browser's sync record: which Google account this browser is connected
 * to, and for each library the note of how every record stood when the browser
 * and Drive last agreed (docs/architecture/SAVED_DATA.md). A missing or unreadable
 * record means not connected, and connecting again merges as a first sync,
 * which deletes nothing. */

import { isCount, type Seen } from '@/lib/sync/merge'
import type { LibraryNote } from '@/lib/sync/run'
import { readStorage, removeStorage, watchStorage, writeStorage } from './storage'

const SYNC_KEY = 'stargazer.sync'

export interface SyncState {
  account: string
  syncedAt: number
  teams: LibraryNote
  rosters: LibraryNote
}

const readNote = (raw: unknown): LibraryNote | null => {
  if (typeof raw !== 'object' || raw === null) return null
  const { checksum, seen } = raw as Record<string, unknown>
  if (typeof checksum !== 'string') return null
  if (typeof seen !== 'object' || seen === null || Array.isArray(seen)) return null
  const clean: [string, Seen[string]][] = []
  for (const [id, entry] of Object.entries(seen)) {
    if (!Array.isArray(entry) || entry.length !== 3) return null
    const [rev, content, name] = entry as unknown[]
    if (!isCount(rev) || typeof content !== 'string' || typeof name !== 'string') return null
    clean.push([id, [rev, content, name]])
  }
  return { checksum, seen: Object.fromEntries(clean) }
}

export function readSyncState(): SyncState | null {
  const raw = readStorage(SYNC_KEY)
  if (!raw) return null
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return null
  }
  if (typeof parsed !== 'object' || parsed === null) return null
  const { account, syncedAt, teams, rosters } = parsed as Record<string, unknown>
  if (typeof account !== 'string' || account.length === 0) return null
  const teamsNote = readNote(teams)
  const rostersNote = readNote(rosters)
  if (!teamsNote || !rostersNote) return null
  return {
    account,
    syncedAt: typeof syncedAt === 'number' ? syncedAt : 0,
    teams: teamsNote,
    rosters: rostersNote,
  }
}

export const writeSyncState = (state: SyncState): boolean =>
  writeStorage(SYNC_KEY, JSON.stringify(state))

export const clearSyncState = (): void => removeStorage(SYNC_KEY)

// Runs `onChange` when another tab syncs, connects or disconnects.
export const watchSyncState = (onChange: () => void): (() => void) =>
  watchStorage(SYNC_KEY, onChange)
