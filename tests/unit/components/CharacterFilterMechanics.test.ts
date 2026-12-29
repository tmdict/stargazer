// @vitest-environment jsdom
import { h, nextTick, ref } from 'vue'
import { createPinia } from 'pinia'
import { afterEach, expect, it } from 'vitest'

import CharacterFilterMechanics from '@/components/CharacterFilterMechanics.vue'
import { loadCharacters } from '@/lib/dataLoader'
import { inMenus, type MechanicPick } from '@/lib/mechanics'
import { emptyPages, mountInPage, unmountAll } from '../fixtures/mount'

afterEach(unmountAll)

// A link can filter by a mechanic the menu leaves out. Were it missing from
// either look, the list would be cut short with nothing to say why or undo it.
it('shows a picked mechanic the menu leaves out, as chips and as a menu', async () => {
  expect(inMenus('stun')).toBe(false)
  const pick = ref<MechanicPick | null>({ tag: 'stun', mods: [] })
  const page = mountInPage(
    {
      render: () =>
        h(CharacterFilterMechanics, {
          pool: loadCharacters(),
          modelValue: pick.value,
          'onUpdate:modelValue': (next: MechanicPick | null) => (pick.value = next),
        }),
    },
    createPinia(),
    emptyPages(),
  )
  const chip = () =>
    [...page.querySelectorAll<HTMLButtonElement>('.tray button')].find((button) =>
      button.textContent?.includes('Stun'),
    )
  expect(chip()?.getAttribute('aria-pressed')).toBe('true')

  page
    .querySelector<HTMLButtonElement>('[aria-label="Fold the chips back into the dropdown"]')!
    .click()
  await nextTick()
  expect(chip()).toBeUndefined()
  expect(page.querySelector('.menu')?.textContent).toContain('Stun')
})
