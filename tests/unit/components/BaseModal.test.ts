// @vitest-environment jsdom
import { h, nextTick } from 'vue'
import { createPinia } from 'pinia'
import { afterEach, describe, expect, it } from 'vitest'

import BaseModal from '@/components/modals/BaseModal.vue'
import DropdownSelect from '@/components/ui/DropdownSelect.vue'
import { mountInPage, unmountAll } from '../fixtures/mount'

describe('BaseModal outside clicks', () => {
  afterEach(() => {
    unmountAll()
  })

  const click = (el: Element, pressedOn = el): void => {
    pressedOn.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    el.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
  }

  // A floating list sits outside the modal's DOM, so the modal would take a
  // pick in it for a click outside and close.
  it('stays open for a pick in a floating dropdown list inside it', async () => {
    let closed = 0
    const picked: string[] = []
    mountInPage(
      {
        render: () =>
          h(
            BaseModal,
            { show: true, label: 'Import', onClose: () => closed++ },
            {
              default: () =>
                h(DropdownSelect, {
                  label: 'Unit',
                  variant: 'dark',
                  floating: true,
                  clickOnly: true,
                  items: [{ key: 'hero', label: 'Hero', selected: false }],
                  onSelect: (key: string) => picked.push(key),
                }),
            },
          ),
      },
      createPinia(),
    )

    click(document.querySelector('.dropdown button')!)
    await nextTick()
    const row = document.querySelector('.list.floating button')!
    expect(row.closest('[role="dialog"]')).toBeNull()
    click(row)
    await nextTick()
    expect(picked).toEqual(['hero'])
    expect(closed).toBe(0)
  })

  it('stays open when a press that began inside is let go on the backdrop', () => {
    let closed = 0
    mountInPage(
      { render: () => h(BaseModal, { show: true, label: 'Import', onClose: () => closed++ }) },
      createPinia(),
    )
    const backdrop = document.querySelector('.overlay')!
    click(backdrop, document.querySelector('[role="dialog"]')!)
    expect(closed).toBe(0)
    click(backdrop)
    expect(closed).toBe(1)
  })
})
