<script setup lang="ts">
/* A button among a page's controls, drawn to suit where it stands: the wide
   layout's button with its icon and word; on a phone (PageControls) a round
   icon, its word with `text` or without an icon, or both with `withIcon`; and in
   the "more" menu a row. `iconOnly` leaves the word to the menu. `solid` marks
   one of the page's main actions, which keeps its fill on a phone, and `pressed`
   makes it a switch, filled while it is on. An owner with a two-step
   confirm (useArmedConfirm) passes `armed`. `dot` marks it as waiting for a
   press. A page whose buttons have a look of their own names its class in
   `wideClass`. The default slot stands after the word, such as a
   count, and is read out with it. */

import { computed, onScopeDispose, watch } from 'vue'

import ConfirmLabel from './ConfirmLabel.vue'
import DropdownRow from './DropdownRow.vue'
import { isMenuPlace, useControlPlace, usePageControls } from '@/composables/usePageControls'
import { useI18nStore } from '@/stores/i18n'

const {
  variant = 'primary',
  armed = undefined,
  pressed = undefined,
  wideClass = 'control-btn',
  text = false,
  withIcon = false,
  dot = false,
} = defineProps<{
  label: string
  variant?: 'primary' | 'secondary' | 'danger'
  compact?: boolean
  solid?: boolean
  pressed?: boolean
  text?: boolean
  withIcon?: boolean
  iconOnly?: boolean
  armed?: boolean
  dot?: boolean
  // What it acts on, beside its word in the "more" menu.
  meta?: string
  wideClass?: string
}>()

const slots = defineSlots<{ icon?(): unknown; default?(): unknown }>()

const i18n = useI18nStore()
const place = useControlPlace()
const controls = usePageControls()

const inMenu = computed(() => isMenuPlace(place.value))
const withText = computed(() => place.value !== null && (text || withIcon || !slots.icon))

const dotInMenu = computed(() => dot && inMenu.value)
watch(
  dotInMenu,
  (on, was) => {
    if (controls && on !== !!was) controls.menuDots.value += on ? 1 : -1
  },
  { immediate: true },
)
onScopeDispose(() => {
  if (controls && dotInMenu.value) controls.menuDots.value--
})
</script>

<template>
  <DropdownRow v-if="inMenu" :label :meta :danger="place === 'danger'" :armed>
    <ConfirmLabel v-if="armed !== undefined" :armed :label />
    <template v-else>{{ label }}</template>
    <span v-if="dot" class="drive-dot row-dot" />
  </DropdownRow>
  <button
    v-else
    type="button"
    :class="[
      place ? 'control-btn' : wideClass,
      place && !solid && !pressed && !armed ? 'secondary' : variant,
      {
        compact,
        solid: solid || pressed,
        'with-text': withText,
        'with-icon': withText && withIcon && !iconOnly,
        'confirm-armed': armed,
        'drive-dot-host': dot,
      },
    ]"
    :aria-label="armed ? i18n.t('app.confirm') : slots.default ? undefined : label"
    :aria-pressed="pressed"
  >
    <slot v-if="!withText || withIcon" name="icon" />
    <span v-if="!iconOnly" class="btn-text">
      <ConfirmLabel v-if="armed !== undefined" :armed :label />
      <template v-else>{{ label }}</template>
    </span>
    <slot />
    <span v-if="dot" class="drive-dot drive-dot-corner" />
  </button>
</template>

<style scoped>
.row-dot {
  display: inline-block;
  margin-left: var(--spacing-sm);
  vertical-align: middle;
}
</style>
