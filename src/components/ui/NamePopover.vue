<script setup lang="ts">
/* A name box that opens under the button in its default slot, for saving
   something new under a name: Enter or Save commits, Esc or Cancel closes.
   It opens with `name` filled in and selected. In a phone's control rows
   (PageControls), which would cut it off, it floats over the page instead,
   under `anchor`, or under the "more" menu's button when its own button is a
   row of that menu. */

import { computed, ref, useId, watch } from 'vue'

import { useClosesWithDropdowns } from '@/composables/useDropdown'
import { useFloatingPanel } from '@/composables/useFloatingPanel'
import { tabbable } from '@/composables/useFloatingTabOrder'
import { isMenuPlace, useControlPlace, usePageControls } from '@/composables/usePageControls'
import { useThemeRegion } from '@/composables/useThemeRegion'
import { MAX_NAME_LENGTH } from '@/lib/names'
import { useI18nStore } from '@/stores/i18n'
import { holdFocus, isComposing } from '@/utils/keyboard'

const { label, name, anchor } = defineProps<{
  label: string
  name: string
  anchor?: HTMLElement
}>()

const open = defineModel<boolean>('open', { required: true })

const emit = defineEmits<{ commit: [name: string] }>()

const i18n = useI18nStore()
const inputId = useId()
const value = ref('')
const input = ref<HTMLInputElement>()

watch(
  input,
  (el) => {
    el?.focus()
    el?.select()
  },
  { flush: 'post' },
)

const place = useControlPlace()
const controls = usePageControls()
const rootRef = ref<HTMLElement>()
const panelRef = ref<HTMLElement>()
const floating = computed(() => place.value !== null)
const floatsFrom = computed(() => {
  if (anchor) return anchor
  const inMenu = isMenuPlace(place.value)
  return (inMenu ? controls?.menuButton.value : null) ?? rootRef.value
})
const floatingOpen = (): boolean => open.value && floating.value
const floatingStyle = useFloatingPanel(floatsFrom, panelRef, floatingOpen)
useClosesWithDropdowns(floatingOpen, { hide: () => (open.value = false), rootRef, panelRef })
const region = useThemeRegion(floatsFrom)

// The box gives the focus to its button, as a click in Safari focuses none and a
// row of the menu goes with it.
const openerButton = (): HTMLElement | undefined => {
  const from = floatsFrom.value
  return from?.matches('button') ? from : tabbable(from)[0]
}
let giveFocusBack: ReturnType<typeof holdFocus> | null = null

watch(
  open,
  (isOpen) => {
    if (isOpen) {
      value.value = name
      giveFocusBack = holdFocus()
    }
    // The focus would fall to <body> with the box.
    else if (panelRef.value?.contains(document.activeElement)) giveFocusBack?.(openerButton())
  },
  { immediate: true },
)

const commit = (): void => {
  open.value = false
  emit('commit', value.value)
}

const onEnter = (event: KeyboardEvent): void => {
  if (isComposing(event)) return
  event.preventDefault()
  commit()
}

// Esc goes no further than the box, so a page-wide Esc (the hero grid's
// Select mode beside the generator's Save) keeps its own state.
const onEsc = (event: KeyboardEvent): void => {
  if (!isComposing(event)) open.value = false
}
</script>

<template>
  <span ref="rootRef" class="popover-anchor">
    <slot />
    <Teleport to="body" :disabled="!floating">
      <div
        v-if="open"
        ref="panelRef"
        class="name-popover"
        :class="{ floating }"
        :style="floatingStyle"
        v-bind="floating ? region() : undefined"
        role="dialog"
        :aria-label="label"
        @keydown.esc.stop="onEsc"
      >
        <label class="name-popover-label" :for="inputId">{{ label }}</label>
        <input
          :id="inputId"
          ref="input"
          v-model="value"
          class="name-popover-input"
          type="text"
          :maxlength="MAX_NAME_LENGTH"
          spellcheck="false"
          @keydown.enter="onEnter"
        />
        <div class="name-popover-actions">
          <button type="button" class="popover-btn solid-btn" @click="commit">
            {{ i18n.t('app.save') }}
          </button>
          <button type="button" class="popover-btn solid-btn secondary" @click="open = false">
            {{ i18n.t('app.cancel') }}
          </button>
        </div>
      </div>
    </Teleport>
  </span>
</template>

<style scoped>
.popover-anchor {
  position: relative;
  display: inline-flex;
}

.name-popover {
  position: absolute;
  top: calc(100% + 8px);
  left: 50%;
  transform: translateX(-50%);
  z-index: var(--z-dropdown);
  background: var(--color-bg-primary);
  border: 1.5px solid var(--color-border-primary);
  border-radius: var(--radius-large);
  box-shadow: var(--shadow-float);
  padding: var(--spacing-md);
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
  width: 240px;
}

.name-popover.floating {
  position: fixed;
  transform: none;
}

.name-popover-label {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--color-text-secondary);
}

.name-popover-input {
  font: inherit;
  font-size: max(0.85rem, var(--field-min-font-size));
  padding: 6px 8px;
  border: 1.5px solid var(--color-border-primary);
  border-radius: var(--radius-medium);
  background: var(--color-bg-raised);
  color: var(--color-text-primary);
}

.name-popover-input:focus {
  outline: none;
  border-color: var(--color-primary);
}

.name-popover-actions {
  display: flex;
  gap: var(--spacing-sm);
}

.popover-btn {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 30px;
  padding: 4px 8px;
  font-size: 0.8rem;
}
</style>
