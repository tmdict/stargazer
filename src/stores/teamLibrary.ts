/* The saved-teams library: named canonical snapshots of N-grid teams, persisted
 * under one localStorage blob.
 *
 * Layering: this store returns typed results and never surfaces user feedback;
 * toasts belong to the calling components/composables (stores must not call
 * composables). Mutations re-read the stored blob first (read-modify-write) so
 * two same-origin tabs clobber each other per-mutation rather than resurrecting
 * whole stale arrays, and the list follows another tab's writes. Once a
 * write fails the in-memory list is the only copy, so mutations build on it
 * until a write lands again, and `persisted` lets callers report the loss.
 */

import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import { importInto, type ImportOutcome } from '@/lib/exportFile'
import { duplicateName, nextAutoName, sanitizeName } from '@/lib/names'
import { readStoredLibrary } from '@/lib/storedLibrary'
import type { MergeOutcome } from '@/lib/sync/merge'
import { MAX_SAVED_TEAMS, type TeamModeKey } from '@/lib/teams/modes'
import { canonicalTeamData, validateSavedTeam, type SavedTeam } from '@/lib/teams/savedTeam'
import { buildExport, parseImport, type TeamsExportFile } from '@/lib/teams/transfer'
import { readStorage, watchStorage, writeStorage } from '@/utils/storage'

const LIBRARY_KEY = 'stargazer.teams.saved'

const writeLibrary = (teams: SavedTeam[]): boolean =>
  writeStorage(LIBRARY_KEY, JSON.stringify(teams))

export const useTeamLibrary = defineStore('teamLibrary', () => {
  /* Whether a read since the last sync found the stored value missing or not
   * a list. The next write puts a list there, so a later read no longer says
   * so, and Drive sync must not take the records for deleted ones. */
  let unreadable = false
  // The stored value is a plain array of records (docs/architecture/SAVED_DATA.md).
  const readLibrary = (): SavedTeam[] => {
    const stored = readStoredLibrary(readStorage(LIBRARY_KEY), validateSavedTeam, 'saved team')
    unreadable ||= stored.unreadable
    return stored.records
  }

  const teams = ref<SavedTeam[]>(readLibrary())
  // Whether the last mutation reached storage.
  const persisted = ref(true)

  const count = computed(() => teams.value.length)

  // Ids of teams that gave way in a sync to the same team on Drive, each with
  // the id it goes on under.
  const joined = new Map<string, string>()

  const get = (id: string | null): SavedTeam | undefined => {
    if (id === null) return undefined
    const byId = (wanted: string | undefined) => teams.value.find((team) => team.id === wanted)
    return byId(id) ?? byId(joined.get(id))
  }

  // Mutations and the full export start from the stored blob, so a second
  // tab's writes survive a change and reach a backup.
  const stored = (): SavedTeam[] => (persisted.value ? readLibrary() : [...teams.value])

  const mutate = <T>(action: (fresh: SavedTeam[]) => T): T => {
    const fresh = stored()
    const result = action(fresh)
    persisted.value = writeLibrary(fresh)
    teams.value = fresh
    return result
  }

  watchStorage(LIBRARY_KEY, () => {
    teams.value = stored()
  })

  /* An empty/absent name falls back to the next auto-name; null when at cap
   * or when the data doesn't canonicalize. Canonical `data` is this store's
   * invariant, so it is enforced here rather than trusted from callers
   * (idempotent for the already-canonical strings they normally pass). */
  const saveAsNew = (mode: TeamModeKey, data: string, name?: string): SavedTeam | null =>
    mutate((fresh) => {
      if (fresh.length >= MAX_SAVED_TEAMS) return null
      const canonical = canonicalTeamData(data)
      if (!canonical) return null
      const now = Date.now()
      const team: SavedTeam = {
        id: crypto.randomUUID(),
        name:
          sanitizeName(name) ??
          nextAutoName(
            fresh.map((t) => t.name),
            'Team',
          ),
        mode,
        data: canonical,
        createdAt: now,
        updatedAt: now,
      }
      fresh.push(team)
      return team
    })

  /* Content-only update: name and createdAt keep. */
  const update = (id: string, data: string): boolean =>
    mutate((fresh) => {
      const team = fresh.find((t) => t.id === id)
      const canonical = canonicalTeamData(data)
      if (!team || !canonical) return false
      team.data = canonical
      team.updatedAt = Date.now()
      return true
    })

  /* The last-modified sort and the card's "updated" label both read `updatedAt`,
   * so a relabel deliberately leaves it alone. */
  const rename = (id: string, name: string): boolean =>
    mutate((fresh) => {
      const team = fresh.find((t) => t.id === id)
      const clean = sanitizeName(name)
      if (!team || !clean) return false
      team.name = clean
      return true
    })

  const remove = (id: string): void =>
    mutate((fresh) => {
      const index = fresh.findIndex((t) => t.id === id)
      if (index !== -1) fresh.splice(index, 1)
    })

  const removeAll = (): void =>
    mutate((fresh) => {
      fresh.length = 0
    })

  const duplicate = (id: string): SavedTeam | null =>
    mutate((fresh) => {
      if (fresh.length >= MAX_SAVED_TEAMS) return null
      const source = fresh.find((t) => t.id === id)
      if (!source) return null
      const now = Date.now()
      const copy: SavedTeam = {
        ...source,
        id: crypto.randomUUID(),
        name: duplicateName(source.name),
        createdAt: now,
        updatedAt: now,
      }
      fresh.push(copy)
      return copy
    })

  const exportTeams = (selection: readonly SavedTeam[] = stored()): TeamsExportFile =>
    buildExport(selection, new Date().toISOString())

  // Merge-only (lib/exportFile).
  const importTeams = (raw: string): ImportOutcome =>
    mutate((fresh) => importInto(fresh, parseImport(raw, fresh), MAX_SAVED_TEAMS))

  // Drive sync's one way in (lib/sync/run): the merge runs on the stored
  // records, and the records of a `merged` outcome replace them. Any other
  // outcome leaves storage as it is. Boards still tied to a team that gave way
  // to Drive's copy of it find that copy through `get`.
  const applySync = (
    merge: (current: readonly SavedTeam[], unreadable: boolean) => MergeOutcome<SavedTeam>,
  ): MergeOutcome<SavedTeam> => {
    const outcome = merge(stored(), unreadable)
    if (outcome.status !== 'merged') return outcome
    for (const [from, to] of outcome.joined) joined.set(from, to)
    persisted.value = writeLibrary(outcome.records)
    teams.value = outcome.records
    if (persisted.value) unreadable = false
    return outcome
  }

  // Another tab's sync has just written the stored list, so a value this tab
  // found missing earlier no longer says anything about it.
  const syncedElsewhere = (): void => {
    unreadable = false
  }

  return {
    teams,
    persisted,
    count,
    get,
    saveAsNew,
    update,
    rename,
    remove,
    removeAll,
    duplicate,
    exportTeams,
    importTeams,
    applySync,
    syncedElsewhere,
  }
})
