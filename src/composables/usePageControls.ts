/* Where a page's controls go on a phone. A page writes each control once, in
 * its wide layout, inside a PageControlsItem that names its place. Under a
 * PageControls, on a phone, the item moves the control to that place's row, and
 * the control draws itself to suit (useControlPlace). Anywhere else the item
 * draws nothing of its own. */

import {
  computed,
  inject,
  provide,
  type ComputedRef,
  type InjectionKey,
  type Ref,
  type ShallowRef,
} from 'vue'

/* `top`: what the page works on, or its search, then one or two frequent
 * actions. `settings`: the choices, most used first, and actions on the list
 * below them, such as Undo; a page with a single setting, or with nothing to
 * name in `top`, has them there instead. `filters`: the icons above a hero list.
 * `bar`: the page's main action, two at most, then link, copy, download and the
 * boards' Clear as icons, pinned to the bottom. The rest are the "more" menu:
 * actions used now and then, then anything else that deletes or clears,
 * wherever the wide layout has it, then what explains the page.
 *
 * A phone may leave a control's word out for an icon, but never uses another
 * word than the wide layout. */
export type ControlPlace = 'top' | 'settings' | 'filters' | 'bar' | MenuPlace
type MenuPlace = 'more' | 'danger' | 'note'

type PlaceElement = Readonly<ShallowRef<HTMLElement | null>>

interface PageControls {
  places: Record<ControlPlace, PlaceElement>
  // What a panel opened from the menu hangs from once the menu has closed.
  menuButton: PlaceElement
  // Controls in the menu that ask for a dot on its button.
  menuDots: Ref<number>
}

const CONTROLS: InjectionKey<PageControls> = Symbol('page controls')
const PLACE: InjectionKey<ComputedRef<ControlPlace | null>> = Symbol('control place')

/* Where a bottom sheet keeps the bar of the controls written in it. */
export const SHEET_BAR: InjectionKey<PlaceElement> = Symbol('sheet bar')

const NO_PLACE = computed(() => null)

export const isMenuPlace = (place: ControlPlace | null): place is MenuPlace =>
  place === 'more' || place === 'danger' || place === 'note'

export const providePageControls = (controls: PageControls): void => provide(CONTROLS, controls)

export const usePageControls = (): PageControls | null => inject(CONTROLS, null)

export const provideControlPlace = (place: ComputedRef<ControlPlace | null>): void =>
  provide(PLACE, place)

/* The place this control is drawn in, or null in a wide layout. */
export const useControlPlace = (): ComputedRef<ControlPlace | null> => inject(PLACE, NO_PLACE)
