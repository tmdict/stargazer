// @vitest-environment jsdom
import { expect, it } from 'vitest'

import { clearSiteStorage, writeStorage } from '@/utils/storage'

it("clears the site's keys only, and lets no later save write them back", () => {
  localStorage.setItem('stargazer.teams.saved', '[]')
  localStorage.setItem('stargazer.prefs', '{}')
  localStorage.setItem('another.app', 'kept')

  clearSiteStorage()
  expect(Object.keys(localStorage)).toEqual(['another.app'])

  expect(writeStorage('stargazer.arena', 'board')).toBe(false)
  expect(localStorage.getItem('stargazer.arena')).toBeNull()
})
