<script setup lang="ts">
/* A row of joined buttons in the team import: a card's map, the team a
   formation shot shows and a map's winner. */

import { Team } from '@/lib/types/team'

export interface ChoiceOption {
  label: string
  on: boolean
  // Coloured as a team, or as a choice another screenshot also made.
  look?: Team | 'clash'
}

defineProps<{
  label: string
  options: readonly ChoiceOption[]
  disabled?: boolean
}>()

const emit = defineEmits<{ pick: [index: number] }>()
</script>

<template>
  <div class="seg" role="group" :aria-label="label">
    <button
      v-for="(option, index) in options"
      :key="index"
      type="button"
      class="seg-btn"
      :class="{
        on: option.on,
        clash: option.look === 'clash',
        ally: option.look === Team.ALLY,
        enemy: option.look === Team.ENEMY,
      }"
      :aria-pressed="option.on"
      :disabled
      @click.stop="emit('pick', index)"
    >
      {{ option.label }}
    </button>
  </div>
</template>

<style scoped>
.seg {
  display: flex;
  border: 1px solid var(--import-border);
  border-radius: var(--radius-medium);
  overflow: hidden;
}

.seg-btn {
  flex: 1 1 0;
  min-width: 0;
  padding: 3px 2px;
  border: none;
  border-right: 1px solid var(--import-border);
  background: transparent;
  color: var(--import-text-dim);
  font: inherit;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;
  transition:
    background var(--transition-fast),
    color var(--transition-fast);
}

.seg-btn:last-child {
  border-right: none;
}

.seg-btn:hover:not(:disabled) {
  background: var(--import-surface-hover);
  color: var(--import-text);
}

.seg-btn:disabled {
  opacity: 0.4;
  cursor: default;
}

.seg-btn.on {
  background: var(--color-accent-active);
  color: #fff;
}

.seg-btn.on:disabled {
  opacity: 1;
}

.seg-btn.on.clash {
  background: var(--color-danger);
}

.seg-btn.on.ally {
  background: var(--import-ally);
}

.seg-btn.on.enemy {
  background: var(--import-enemy);
}

@media (pointer: coarse) {
  .seg-btn {
    padding: 8px 4px;
  }
}
</style>
