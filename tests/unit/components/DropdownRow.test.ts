// @vitest-environment jsdom
import { h } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import { afterEach, expect, it } from 'vitest'

import DropdownRow from '@/components/ui/DropdownRow.vue'
import { mountInPage, unmountAll } from '../fixtures/mount'

afterEach(unmountAll)

// Guards the bug where the row's unset `href` passed through to RouterLink and
// blanked the address it renders, so a menu link could not open in a new tab.
it('gives a row with an app route its address', () => {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/:any(.*)', component: { render: () => null } }],
  })
  mountInPage(
    { render: () => h(DropdownRow, { label: 'Glossary', to: '/guide/glossary' }) },
    router,
  )
  expect(document.querySelector('a.row')?.getAttribute('href')).toBe('/guide/glossary')
})
