<script setup lang="ts">
/* A toggle chip with a count, or with a `note` in its place. `large` is the size
   of the dropdown pills it sits beside; `dark` is for the guide's panels. With
   `join` it is one part of a pill made of several chips, square on the sides
   where the pill goes on. With `to` it is a link, dashed. */

import { computed, type Component } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'

import type { PillJoin } from '@/composables/usePillJoins'

const { to } = defineProps<{
  label: string
  count?: number
  note?: string
  active?: boolean
  large?: boolean
  dark?: boolean
  join?: PillJoin
  to?: RouteLocationRaw
}>()

const tag = computed((): Component | string => (to ? RouterLink : 'button'))
</script>

<template>
  <component
    :is="tag"
    v-bind="to ? { to } : { type: 'button', 'aria-pressed': active }"
    class="chip"
    :class="{
      active,
      large,
      dark,
      joined: join,
      'joins-left': join?.left,
      'joins-right': join?.right,
      link: to,
    }"
  >
    <span>{{ label }}</span>
    <span v-if="note || count !== undefined" class="count">{{ note || count }}</span>
  </component>
</template>

<style scoped>
.chip {
  display: inline-flex;
  align-items: center;
  gap: var(--chip-count-gap);
  padding: var(--chip-padding-block) 10px;
  border: var(--chip-border) solid var(--color-border-primary);
  border-radius: 999px;
  background: var(--color-bg-raised);
  color: var(--color-text-secondary);
  font: inherit;
  font-size: var(--chip-font-size);
  font-weight: 600;
  line-height: var(--chip-line-height);
  white-space: nowrap;
  cursor: pointer;
  transition: border-color var(--transition-fast);
}

.count {
  opacity: var(--chip-count-opacity);
}

.link {
  border-style: dashed;
  border-color: color-mix(in srgb, var(--color-text-secondary) 55%, transparent);
  text-decoration: none;
}

.chip:hover {
  border-color: var(--color-primary);
}

.chip.active {
  border-color: var(--color-primary);
  background: var(--color-primary);
  color: #fff;
}

.chip.active:not(.dark) .count {
  opacity: 0.8;
}

.chip:disabled {
  opacity: 0.4;
  cursor: default;
}

.chip:disabled:hover {
  border-color: var(--color-border-primary);
}

.large {
  min-height: var(--pill-large-height);
  padding: 0 var(--pill-large-padding);
  border-width: var(--pill-large-border);
  font-size: var(--control-font-size);
  font-weight: var(--control-font-weight);
}

.dark {
  padding: var(--chip-dark-padding-block) 9px;
  border-width: 1px;
  border-color: var(--chip-dark-border-color);
  background: transparent;
  color: var(--chip-dark-color);
  font-size: var(--chip-dark-font-size);
}

.dark:hover {
  border-color: var(--color-accent);
}

.dark.active {
  border-color: var(--color-accent);
  background: var(--chip-dark-active-background);
  color: var(--color-accent);
}

.dark:disabled:hover {
  border-color: var(--chip-dark-border-color);
}

.joined,
.joined:disabled:hover {
  border-color: var(--color-primary);
}

.joined {
  transition: none;
}

.joined:disabled {
  opacity: 1;
  color: color-mix(in srgb, var(--color-text-secondary) 40%, transparent);
}

.joined:not(.active):not(:disabled):hover {
  background: var(--color-bg-tertiary);
}

.joins-left {
  border-top-left-radius: 0;
  border-bottom-left-radius: 0;
}

.active + .active.joins-left {
  border-left-color: color-mix(in srgb, var(--color-primary) 50%, var(--color-bg-raised));
}

.chip.joined.joins-right {
  border-right-color: transparent;
  border-top-right-radius: 0;
  border-bottom-right-radius: 0;
}
</style>
