<script setup lang="ts">
/* A round icon button in an upgrade dock, with its hover tooltip; a `label`
   makes it a pill holding that word, which on a phone is one of the page's
   controls (PageControls). `danger` marks a two-step
   destructive control (useArmedConfirm), whose first click only arms it.
   `primary` fills it for the main action of a bar. */

import { watch } from 'vue'

import ControlButton from './ControlButton.vue'
import TooltipPopup from './TooltipPopup.vue'
import { useHoverTooltip } from '@/composables/useHoverTooltip'
import { useControlPlace } from '@/composables/usePageControls'

const props = defineProps<{
  tip: string
  disabled?: boolean
  danger?: boolean
  primary?: boolean
  armed?: boolean
  label?: string
  // What it acts on, beside its word in the "more" menu.
  meta?: string
}>()

const emit = defineEmits<{ click: [] }>()

const place = useControlPlace()

const {
  anchor: tipEl,
  showTooltip: tipShown,
  onMouseEnter: showTip,
  onMouseLeave: hideTip,
} = useHoverTooltip()

// A button disabled under the pointer never fires mouseleave, so its tip
// closes here. A repeatable action closes it on click too; an arming click
// keeps it, since the button stays live for the confirm.
watch(
  () => props.disabled,
  (disabled) => disabled && hideTip(),
)
const handleClick = (): void => {
  if (!props.danger) hideTip()
  emit('click')
}
</script>

<template>
  <ControlButton
    v-if="place && label"
    :label
    :meta
    :variant="danger ? 'danger' : 'primary'"
    :solid="primary"
    :armed="danger ? armed : undefined"
    :disabled
    @click="handleClick"
  />
  <button
    v-else
    type="button"
    class="dock-chip"
    :class="{ danger, primary, text: label, 'confirm-armed': armed }"
    :disabled
    :aria-label="tip"
    @click="handleClick"
    @mouseenter="showTip"
    @mouseleave="hideTip"
  >
    <slot>{{ label }}</slot>
  </button>
  <TooltipPopup v-if="tipShown && tipEl" :target-element="tipEl">
    <template #content>{{ tip }}</template>
  </TooltipPopup>
</template>

<style scoped>
.dock-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: calc(20px * var(--dock-scale));
  height: calc(20px * var(--dock-scale));
  padding: 0;
  border: none;
  border-radius: 999px;
  background: var(--dock-chip-fill);
  color: var(--color-text-secondary);
  font-size: calc(0.62rem * var(--dock-scale));
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.dock-chip:hover:not(:disabled):not(.danger):not(.primary) {
  background: var(--dock-chip-fill-hover);
  color: var(--color-text-primary);
}

.dock-chip:disabled {
  opacity: 0.35;
  cursor: default;
}

.dock-chip :slotted(svg) {
  scale: var(--dock-scale);
}

.dock-chip.danger {
  width: calc(18px * var(--dock-scale));
  height: calc(18px * var(--dock-scale));
  color: var(--color-danger-text);
}

.dock-chip.primary {
  background: var(--color-primary);
  color: #fff;
}

.dock-chip.primary:hover:not(:disabled) {
  background: var(--color-primary-hover);
}

.dock-chip.text {
  width: auto;
  height: calc(20px * var(--dock-scale));
  padding: 0 calc(7px * var(--dock-scale));
}

.dock-chip.danger:hover:not(:disabled),
.dock-chip.danger.confirm-armed {
  background: var(--color-danger);
  color: #fff;
}
</style>
