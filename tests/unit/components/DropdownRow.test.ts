// @vitest-environment jsdom
import { h } from 'vue'
import { afterEach, expect, it } from 'vitest'

import DropdownRow from '@/components/ui/DropdownRow.vue'
import { emptyPages, mountInPage, unmountAll } from '../fixtures/mount'

afterEach(unmountAll)

// Guards the bug where the row's unset `href` passed through to RouterLink and
// blanked the address it renders, so a menu link could not open in a new tab.
it('gives a row with an app route its address', () => {
  mountInPage(
    { render: () => h(DropdownRow, { label: 'Glossary', to: '/guide/glossary' }) },
    emptyPages(),
  )
  expect(document.querySelector('a.row')?.getAttribute('href')).toBe('/guide/glossary')
})
