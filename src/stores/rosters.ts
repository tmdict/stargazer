/* The roster library and the active roster: the picker's source of heroes and
 * the levels they start with (lib/rosters). No active roster means All heroes.
 *
 * Like the saved-team library, this store returns typed results and leaves
 * user feedback to components, re-reads storage before every change, follows
 * another tab's writes to the library, and keeps working in memory when a
 * write fails (`persisted` reports it). The active roster is each tab's own
 * until a reload. */

import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import type { AttrRecord } from '@/lib/characters/attributes'
import { importInto, type ImportOutcome } from '@/lib/exportFile'
import { nextAutoName, sanitizeName } from '@/lib/names'
import {
  buildRostersExport,
  canonicalLevels,
  MAX_ROSTERS,
  newRoster,
  parseRostersImport,
  validateRoster,
  type Roster,
  type RostersExportFile,
} from '@/lib/rosters'
import { readStoredLibrary } from '@/lib/storedLibrary'
import type { MergeOutcome } from '@/lib/sync/merge'
import type { CharacterType } from '@/lib/types/character'
import { readStorage, removeStorage, watchStorage, writeStorage } from '@/utils/storage'

const ROSTERS_KEY = 'stargazer.rosters'
const ACTIVE_KEY = 'stargazer.rosters.active'

const writeRosters = (rosters: Roster[]): boolean =>
  writeStorage(ROSTERS_KEY, JSON.stringify(rosters))

const autoName = (rosters: readonly Roster[]): string =>
  nextAutoName(
    rosters.map((r) => r.name),
    'Roster',
  )

export const useRosters = defineStore('rosters', () => {
  // Whether a read since the last sync found the stored value missing or not
  // a list, as in the saved-team library.
  let unreadable = false
  const readRosters = (): Roster[] => {
    const stored = readStoredLibrary(readStorage(ROSTERS_KEY), validateRoster, 'roster')
    unreadable ||= stored.unreadable
    return stored.records
  }

  const rosters = ref<Roster[]>(readRosters())
  // Whether the last change reached storage.
  const persisted = ref(true)
  const activeId = ref<string | null>(readStorage(ACTIVE_KEY))

  const active = computed(() => rosters.value.find((r) => r.id === activeId.value) ?? null)
  const count = computed(() => rosters.value.length)
  // The name a roster saved without one gets.
  const nextName = computed(() => autoName(rosters.value))

  // Changes and the export start from storage, so a second tab's writes
  // survive a change and reach a backup.
  const stored = (): Roster[] => (persisted.value ? readRosters() : [...rosters.value])

  const mutate = <T>(action: (fresh: Roster[]) => T): T => {
    const fresh = stored()
    const result = action(fresh)
    persisted.value = writeRosters(fresh)
    rosters.value = fresh
    return result
  }

  watchStorage(ROSTERS_KEY, () => {
    rosters.value = stored()
  })

  const setActive = (id: string | null): void => {
    activeId.value = id
    if (id === null) removeStorage(ACTIVE_KEY)
    else writeStorage(ACTIVE_KEY, id)
  }

  // A new roster becomes the active one, since the Rosters tab edits the
  // active roster. An import gives its name and heroes, written with it.
  const create = (
    init: { name?: string; heroes?: Record<string, AttrRecord> } = {},
  ): Roster | null => {
    const created = mutate((fresh) => {
      if (fresh.length >= MAX_ROSTERS) return null
      const roster = newRoster(sanitizeName(init.name) || autoName(fresh), init.heroes ?? {})
      fresh.push(roster)
      return roster
    })
    if (created) setActive(created.id)
    return created
  }

  // A rename leaves `updatedAt` alone: it tracks content edits only.
  const rename = (id: string, name: string): boolean =>
    mutate((fresh) => {
      const roster = fresh.find((r) => r.id === id)
      const clean = sanitizeName(name)
      if (!roster || !clean) return false
      roster.name = clean
      return true
    })

  const remove = (id: string): void => {
    mutate((fresh) => {
      const index = fresh.findIndex((r) => r.id === id)
      if (index !== -1) fresh.splice(index, 1)
    })
    if (activeId.value === id) setActive(null)
  }

  const removeAll = (): void => {
    mutate((fresh) => {
      fresh.length = 0
    })
    setActive(null)
  }

  // Keyed by hero id: levels add or update the hero, null removes it.
  const setHeroes = (id: string, changes: Record<string, AttrRecord | null>): void =>
    mutate((fresh) => {
      const roster = fresh.find((r) => r.id === id)
      if (!roster) return
      const heroes = { ...roster.heroes }
      for (const [heroId, levels] of Object.entries(changes)) {
        if (levels === null) delete heroes[heroId]
        else heroes[heroId] = canonicalLevels(Number(heroId), levels)
      }
      roster.heroes = heroes
      roster.updatedAt = Date.now()
    })

  const levelsFor = (heroId: number): AttrRecord | undefined => active.value?.heroes[heroId]

  // Placeholders stand in for any hero, so every source offers them.
  const isPickable = (character: CharacterType): boolean =>
    !active.value ||
    !!character.placeholder ||
    Object.hasOwn(active.value.heroes, String(character.id))

  const exportRosters = (): RostersExportFile =>
    buildRostersExport(stored(), new Date().toISOString())

  // Merge-only (lib/exportFile). Unless `activate` is false, the first roster
  // the file adds becomes the active one, as a created roster does; a file that
  // adds none changes nothing.
  const importRosters = (raw: string, { activate = true } = {}): ImportOutcome => {
    let added: string | undefined
    const outcome = mutate((fresh) => {
      const before = fresh.length
      const result = importInto(fresh, parseRostersImport(raw, fresh), MAX_ROSTERS)
      added = fresh[before]?.id
      return result
    })
    if (activate && added) setActive(added)
    return outcome
  }

  // Drive sync's one way in (lib/sync/run): the merge runs on the stored
  // rosters, and the records of a `merged` outcome replace them. Any other
  // outcome leaves storage as it is. An active roster that gave way to Drive's
  // copy of it stays active under that id, and one the sync deleted leaves All
  // heroes, as `remove` does.
  const applySync = (
    merge: (current: readonly Roster[], unreadable: boolean) => MergeOutcome<Roster>,
  ): MergeOutcome<Roster> => {
    const outcome = merge(stored(), unreadable)
    if (outcome.status !== 'merged') return outcome
    persisted.value = writeRosters(outcome.records)
    rosters.value = outcome.records
    if (persisted.value) unreadable = false
    const id = activeId.value
    if (id !== null && !active.value) setActive(outcome.joined.get(id) ?? null)
    return outcome
  }

  // Another tab's sync has just written the stored list, so a value this tab
  // found missing earlier no longer says anything about it.
  const syncedElsewhere = (): void => {
    unreadable = false
  }

  return {
    rosters,
    persisted,
    activeId,
    active,
    count,
    nextName,
    setActive,
    create,
    rename,
    remove,
    removeAll,
    setHeroes,
    levelsFor,
    isPickable,
    exportRosters,
    importRosters,
    applySync,
    syncedElsewhere,
  }
})
