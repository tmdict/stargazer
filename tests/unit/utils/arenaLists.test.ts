import { expect, it } from 'vitest'

import { arenaListOfTab, tabOfArenaList } from '@/utils/arenaLists'

// `?tab=` is a link format: the maps list answers to `mapEditor`, its value in
// links, and not to its own key.
it('opens the maps list by its `?tab=` value and leaves other tabs alone', () => {
  expect(arenaListOfTab('mapEditor')).toBe('maps')
  expect(tabOfArenaList('maps')).toBe('mapEditor')
  expect(arenaListOfTab('maps')).toBeUndefined()
  expect(arenaListOfTab('seasonal')).toBe('seasonal')
  expect(arenaListOfTab('rosters')).toBeUndefined()
})
