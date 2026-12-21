<script lang="ts">
/* A row of pill segments: the Teams mode and type pickers and the Saved Teams
   sort and filters (`small`). The default slot replaces a segment's label,
   e.g. with a ConfirmLabel for a two-step confirm. `lead` names the row in
   front of its segments. The owner can narrow a segment's side padding with
   `--segment-inline-padding`, and set the picked segment's fill and text with
   `--segment-active-bg` and `--segment-active-color`. */

export interface Segment {
  key: string
  label: string
  selected: boolean
  // The armed step of a two-step confirm (useArmedConfirm).
  armed?: boolean
  tip?: string
  // A segment that opens a list says whether it is open instead of pressed.
  expanded?: boolean
}
</script>

<script setup lang="ts" generic="T extends Segment">
import TooltipPopup from '@/components/ui/TooltipPopup.vue'
import { useHoverTooltip } from '@/composables/useHoverTooltip'

defineProps<{
  segments: readonly T[]
  small?: boolean
  lead?: string
}>()

const emit = defineEmits<{ select: [key: T['key']] }>()

defineSlots<{ default?(props: { segment: T }): unknown }>()

const { anchor, payload: tip, onMouseEnter, onMouseLeave } = useHoverTooltip<string>()
</script>

<template>
  <!-- Toggle-button semantics (not radiogroup): plain buttons already give the
       full keyboard interaction, where role="radio" would promise the roving
       arrow-key pattern without delivering it. -->
  <div class="segmented-picker" :class="{ small }" role="group">
    <span v-if="lead" class="lead" aria-hidden="true">{{ lead }}</span>
    <button
      v-for="segment in segments"
      :key="segment.key"
      type="button"
      :aria-pressed="segment.expanded === undefined ? segment.selected : undefined"
      :aria-expanded="segment.expanded"
      class="segment"
      :class="{ active: segment.selected, 'confirm-armed': segment.armed }"
      @click="emit('select', segment.key)"
      @mouseenter="segment.tip && onMouseEnter($event, segment.tip)"
      @mouseleave="onMouseLeave"
    >
      <slot :segment>{{ segment.label }}</slot>
    </button>
    <TooltipPopup v-if="tip && anchor" :target-element="anchor">
      <template #content>{{ tip }}</template>
    </TooltipPopup>
  </div>
</template>

<style scoped>
.segmented-picker {
  display: inline-flex;
  background: var(--color-bg-secondary);
  border: 2px solid var(--color-border-primary);
  border-radius: 999px;
  padding: 3px;
  gap: 2px;
}

.segmented-picker.small {
  border-width: 1.5px;
  padding: 2px;
}

.lead {
  align-self: center;
  padding: 0 4px 0 12px;
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--color-text-secondary);
  white-space: nowrap;
}

.segment {
  border: none;
  background: transparent;
  border-radius: 999px;
  padding: 5px var(--segment-inline-padding, 16px);
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--color-text-secondary);
  cursor: pointer;
  transition: all var(--transition-fast);
  white-space: nowrap;
}

.small .segment {
  padding: 3px var(--segment-inline-padding, 12px);
  font-size: 0.78rem;
}

.segment:hover:not(.active):not(.confirm-armed) {
  color: var(--color-primary);
  background: var(--color-bg-tertiary);
}

.segment.active {
  background: var(--segment-active-bg, var(--color-primary));
  color: var(--segment-active-color, #fff);
}

.segment.confirm-armed {
  background: var(--color-danger-hover);
  color: #fff;
}

@media (max-width: 480px) {
  .segmented-picker:not(.small) .segment {
    padding: 4px var(--segment-inline-padding, 10px);
    font-size: 0.78rem;
  }
}
</style>
