<script setup lang="ts">
/* One row of a dropdown's list: a label and an optional trailing detail such
   as a count. A button, or a link when it has somewhere to go. Every
   DropdownSelect list is built from these, so their rows cannot differ. The
   default slot can draw the label as something other than text, such as a
   level. */

import { RouterLink, type RouteLocationRaw } from 'vue-router'

defineProps<{
  label: string
  // Shown before the label, in the owner's `--dropdown-row-lead` colour.
  lead?: string
  meta?: string | number
  metaColor?: string
  selected?: boolean
  // Nested under the row above it.
  sub?: boolean
  // Does something other than choose (Manage, a link); set apart by a rule,
  // which a run of them shares.
  action?: boolean
  // Destroys something; in the danger colour.
  danger?: boolean
  // The armed step of a two-step confirm (useArmedConfirm).
  armed?: boolean
  to?: RouteLocationRaw
  // A page outside the app's routes.
  href?: string
}>()
</script>

<template>
  <RouterLink
    v-if="to"
    :to
    class="row"
    :class="{ selected, sub, action, danger, 'confirm-armed': armed }"
  >
    <span class="label"
      ><span v-if="lead" class="lead">{{ lead }}</span
      ><slot>{{ label }}</slot></span
    >
    <span
      v-if="meta !== undefined"
      class="meta"
      :class="{ colored: metaColor }"
      :style="metaColor && { '--meta-color': metaColor }"
      >{{ meta }}</span
    >
  </RouterLink>
  <component
    :is="href ? 'a' : 'button'"
    v-else
    :href
    :type="href ? undefined : 'button'"
    class="row"
    :aria-current="selected || undefined"
    :class="{ selected, sub, action, danger, 'confirm-armed': armed }"
  >
    <span class="label"
      ><span v-if="lead" class="lead">{{ lead }}</span
      ><slot>{{ label }}</slot></span
    >
    <span
      v-if="meta !== undefined"
      class="meta"
      :class="{ colored: metaColor }"
      :style="metaColor && { '--meta-color': metaColor }"
      >{{ meta }}</span
    >
  </component>
</template>

<style scoped>
.row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--spacing-lg);
  width: 100%;
  padding: var(--spacing-sm) var(--spacing-md);
  border: none;
  border-radius: var(--dropdown-row-radius);
  background: transparent;
  color: var(--color-text-secondary);
  font: inherit;
  font-weight: 600;
  text-align: left;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.row:hover {
  background: var(--dropdown-row-hover);
  color: var(--color-primary);
}

.row.selected {
  background: var(--color-primary);
  color: #fff;
}

.row.selected:has(+ .row.selected) {
  border-bottom-left-radius: 0;
  border-bottom-right-radius: 0;
}

.row.selected + .row.selected {
  border-top-left-radius: 0;
  border-top-right-radius: 0;
}

.row:disabled {
  opacity: 0.4;
  cursor: default;
}

.row:disabled:hover {
  background: transparent;
  color: var(--color-text-secondary);
}

.row.action {
  position: relative;
  margin-top: calc(2 * var(--spacing-xs) + 1px);
  color: var(--color-primary);
}

.row.action + .row.action {
  margin-top: 0;
}

.row.action + .row.action::before {
  content: none;
}

.row.danger,
.row.danger:hover {
  color: var(--color-danger-text);
}

.row.confirm-armed,
.row.confirm-armed:hover {
  background: var(--color-danger-hover);
  color: #fff;
}

.row.action::before {
  content: '';
  position: absolute;
  right: 0;
  bottom: calc(100% + var(--spacing-xs));
  left: 0;
  border-top: 1px solid var(--color-border-light);
}

.label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.lead {
  color: var(--dropdown-row-lead, inherit);
}

.row:hover:not(:disabled) .lead,
.row.selected .lead {
  color: inherit;
}

.sub {
  padding-left: calc(var(--spacing-md) + var(--spacing-sm));
}

.sub .label::before {
  content: '↳';
  margin-right: 6px;
  opacity: 0.55;
}

.meta {
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
  opacity: 0.7;
}

.row:not(.selected) .meta.colored {
  color: var(--meta-color);
  opacity: 1;
}
</style>
