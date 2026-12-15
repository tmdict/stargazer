// @vitest-environment jsdom
import { defineComponent, h, nextTick, ref, type Ref } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useDropdown } from '@/composables/useDropdown'
import { useHoverDrawer } from '@/composables/useHoverDrawer'
import { mountInPage, unmountAll } from '../fixtures/mount'

// A page with a tab, a drawer holding one pick and one menu, a spot outside
// both and a menu of the page's own. Each menu's panel floats outside its
// root, as a teleported one does.
const mount = (held?: Ref<boolean>) => {
  let drawer!: ReturnType<typeof useHoverDrawer>
  const menus: Record<string, ReturnType<typeof useDropdown>> = {}
  mountInPage(
    defineComponent({
      setup() {
        const tab = ref<HTMLElement>()
        const panel = ref<HTMLElement>()
        drawer = useHoverDrawer({ tabRef: tab, panelRef: panel, held })
        const menu = (name: string) => {
          const rootRef = ref<HTMLElement>()
          const panelRef = ref<HTMLElement>()
          menus[name] = useDropdown({ rootRef, panelRef })
          return {
            root: () => h('div', { ref: rootRef }),
            panel: () => h('div', { ref: panelRef, id: `${name}-menu` }),
          }
        }
        const own = menu('own')
        const other = menu('other')
        return () => [
          h('button', {
            ref: tab,
            id: 'tab',
            onPointerenter: drawer.onTabEnter,
            onClick: drawer.onTabPress,
          }),
          h('div', { ref: panel }, [h('a', { id: 'pick', href: '#' }), own.root()]),
          h('p', { id: 'outside' }),
          other.root(),
          own.panel(),
          other.panel(),
        ]
      },
    }),
  )
  const el = (id: string) => document.getElementById(id)!
  const over = (id: string) => el(id).dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))
  const press = (id: string, pointerType: string) =>
    el(id).dispatchEvent(
      Object.assign(new Event('pointerdown', { bubbles: true }), { pointerType }),
    )
  const enterTab = (pointerType = 'mouse') =>
    el('tab').dispatchEvent(Object.assign(new Event('pointerenter'), { pointerType }))
  return { drawer, menus, el, over, press, enterTab }
}

beforeEach(() => vi.useFakeTimers())

afterEach(() => {
  unmountAll()
  document.body.replaceChildren()
  vi.useRealTimers()
})

describe('useHoverDrawer', () => {
  it('stays open after a pick made under the mouse', async () => {
    const { drawer, over, enterTab } = mount()

    enterTab()
    await nextTick()
    over('pick')
    drawer.settle()
    expect(drawer.open.value).toBe(true)
  })

  // Bug: a tap on a hero left the drawer open when a mouse had last been seen
  // on it, since a touch sends no mouse event to end that hover.
  it('closes after a touch pick although a mouse was last seen on the drawer', async () => {
    const { drawer, over, press, enterTab } = mount()

    enterTab()
    await nextTick()
    over('pick')
    press('pick', 'touch')
    drawer.settle()
    expect(drawer.open.value).toBe(false)
  })

  it('ignores every close while held, and closes without hover when the hold ends', async () => {
    const held = ref(true)
    const { drawer, over, press } = mount(held)
    await nextTick()

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    press('outside', 'mouse')
    over('outside')
    vi.runAllTimers()
    expect(drawer.open.value).toBe(true)

    held.value = false
    await nextTick()
    expect(drawer.open.value).toBe(false)
  })

  // Bug: a pin made before a hold outlived it, so a drawer left open under the
  // mouse when the hold ended never closed when the mouse left.
  it('drops a pin when a hold starts', async () => {
    const held = ref(false)
    const { drawer, over, el } = mount(held)

    el('tab').click()
    held.value = true
    await nextTick()
    over('pick')
    held.value = false
    await nextTick()
    expect(drawer.open.value).toBe(true)

    over('outside')
    vi.runAllTimers()
    expect(drawer.open.value).toBe(false)
  })

  // Bug: closing the drawer closed every menu on the page, including one the
  // pointer had just moved to.
  it('counts its own floating menu as inside, and closes that menu alone', async () => {
    const { drawer, menus, over, enterTab } = mount()

    enterTab()
    await nextTick()
    menus.own.show()
    menus.other.show()

    over('own-menu')
    vi.runAllTimers()
    expect(drawer.open.value).toBe(true)

    over('other-menu')
    vi.runAllTimers()
    expect(drawer.open.value).toBe(false)
    expect(menus.own.open.value).toBe(false)
    expect(menus.other.open.value).toBe(true)
  })

  // Bug: Escape closed the drawer and the tab sliding back under the resting
  // pointer opened it again at once.
  it('does not reopen when the tab returns under a pointer that has not moved', async () => {
    const { drawer, enterTab } = mount()

    enterTab()
    await nextTick()
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    enterTab()
    expect(drawer.open.value).toBe(false)

    document.dispatchEvent(new MouseEvent('mousemove', { clientX: 5, clientY: 5 }))
    enterTab()
    expect(drawer.open.value).toBe(true)
  })

  // Bug: a pen tap on the closed tab opened the drawer as a hover, and the
  // tap's own click then closed it.
  it('opens on a pen tap of the closed tab', () => {
    const { drawer, enterTab, el } = mount()

    enterTab('pen')
    el('tab').click()
    expect(drawer.open.value).toBe(true)
  })

  it('closes on one press of the tab after a hover opened it', async () => {
    const { drawer, enterTab, el } = mount()

    enterTab()
    await nextTick()
    el('tab').click()
    expect(drawer.open.value).toBe(false)
  })
})
