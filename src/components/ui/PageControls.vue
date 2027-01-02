<script setup lang="ts">
/* A page's controls (what goes in which place is in usePageControls). It wraps
   the part of a page that holds them. In a wide layout it draws nothing. On a
   phone it puts rows of one look and height above that content: what the page
   works on, with the "more" menu at the end, then the settings, then a hero
   list's icons; and a bar for the main action, pinned to the bottom, where on a
   page with a bottom sheet it stays in one place under the sheet, open or
   closed. Each PageControlsItem inside moves its control to the row it names,
   and a row with nothing in it takes no room. A box that only arranges controls
   in the wide layout takes the `wide-controls` class, which hides it here.

   A host with side padding names it in `--controls-inset`, as the page itself
   does (page.css), so the rows can reach the screen edges and scroll under
   them. `dark` is for a page that is dark in both looks and does not say so on
   an element around this one. */

import { computed, inject, nextTick, onMounted, ref, useTemplateRef, watch } from 'vue'

import DropdownSelect from './DropdownSelect.vue'
import IconMore from './IconMore.vue'
import { useNarrowViewport } from '@/composables/useNarrowViewport'
import { providePageControls, SHEET_BAR } from '@/composables/usePageControls'
import { useI18nStore } from '@/stores/i18n'

const { dark = false } = defineProps<{ dark?: boolean }>()

const i18n = useI18nStore()
const region = computed(() => (dark ? { 'data-theme': 'dark', class: 'dark-content' } : {}))
const phone = useNarrowViewport()
// A pre-rendered page doesn't know the window. Until it starts, empty rows keep
// the room a phone's controls will take, so nothing below them moves.
const waiting = ref(true)
onMounted(() => (waiting.value = false))
const menuDots = ref(0)
const sheetBar = inject(SHEET_BAR, null)

providePageControls({
  places: {
    top: useTemplateRef<HTMLElement>('top'),
    settings: useTemplateRef<HTMLElement>('settings'),
    filters: useTemplateRef<HTMLElement>('filters'),
    bar: useTemplateRef<HTMLElement>('bar'),
    more: useTemplateRef<HTMLElement>('more'),
    danger: useTemplateRef<HTMLElement>('danger'),
    note: useTemplateRef<HTMLElement>('note'),
  },
  menuButton: useTemplateRef<HTMLElement>('menuButton'),
  menuDots,
})

// Read from the page: an item may hold nothing for the moment, or a control that
// draws nothing.
const menu = useTemplateRef<HTMLElement>('menu')
const hasMenu = ref(false)
watch(
  menu,
  (el, _before, onCleanup) => {
    const look = (): void => {
      hasMenu.value = !!el?.querySelector('.page-control > *')
    }
    look()
    if (!el) return
    const observer = new MutationObserver(look)
    observer.observe(el, { childList: true, subtree: true })
    onCleanup(() => observer.disconnect())
  },
  { flush: 'post' },
)

// A press closes the menu, except one that only armed a two-step confirm. A row
// that left with what it deleted keeps the armed class it had.
const onMenuClick = async (event: MouseEvent, close: () => void): Promise<void> => {
  const row = (event.target as Element).closest('button, a')
  if (!row) return
  await nextTick()
  if (!row.isConnected || !row.classList.contains('confirm-armed')) close()
}
</script>

<template>
  <div v-if="waiting" class="phone-controls waiting">
    <div class="room top" />
    <div class="room settings" />
    <div class="room filters" />
  </div>
  <div v-else-if="phone" class="phone-controls" v-bind="region">
    <div class="top-row" :class="{ 'has-menu': hasMenu }">
      <div ref="top" class="place" data-sheet-no-drag />
      <DropdownSelect v-show="hasMenu" floating keep-mounted :label="i18n.t('app.more')">
        <template #trigger="{ open, toggle }">
          <button
            ref="menuButton"
            type="button"
            class="control-btn secondary drive-dot-host"
            :aria-expanded="open"
            :aria-label="i18n.t('app.more')"
            @click="toggle"
          >
            <IconMore class="btn-icon" />
            <span v-if="menuDots > 0" class="drive-dot drive-dot-corner" />
          </button>
        </template>
        <template #default="{ close }">
          <div ref="menu" class="menu" @click="onMenuClick($event, close)">
            <div ref="more" class="menu-part" />
            <div ref="danger" class="menu-part" />
            <div ref="note" class="menu-part note" />
          </div>
        </template>
      </DropdownSelect>
    </div>
    <div ref="settings" class="place" data-sheet-no-drag />
    <div ref="filters" class="place filters" data-sheet-no-drag />
  </div>
  <slot />
  <Teleport :to="sheetBar ?? 'body'" :disabled="!sheetBar">
    <!-- A press anywhere on it closes the page's bottom sheet (BottomSheet). The
         empty handler is for iOS, which sends no click for a spot where nothing
         below the document listens for one. -->
    <div v-if="phone" ref="bar" class="place bar" data-page-bar v-bind="region" @click="() => {}" />
  </Teleport>
</template>

<style scoped>
.phone-controls,
.bar {
  --control-height-tablet: var(--phone-control-height);
  --control-height-mobile: var(--phone-control-height);
  --toggle-chip-padding-tablet: 0 var(--phone-control-padding);
  --toggle-chip-padding-mobile: 0 var(--phone-control-padding);
  --toggle-chip-font-size-tablet: var(--phone-control-font-size);
  --toggle-chip-font-size-mobile: var(--phone-control-font-size);
  --dropdown-trigger-min-width: 0;
}

.phone-controls {
  display: flex;
  flex-direction: column;
  gap: var(--phone-control-row-gap);
}

.phone-controls:not(:has(.page-control > *)) {
  display: none;
}

.room {
  display: none;
  height: var(--phone-control-height);
}

/* The items are still where the page wrote them, and tell which rows will hold
   a control. */
@media (max-width: 768px) {
  .waiting:has(
    ~ :is(.at-top, .at-settings, .at-filters),
    ~ * :is(.at-top, .at-settings, .at-filters)
  ) {
    display: flex;
  }

  .waiting:has(~ .at-top, ~ * .at-top) > .top,
  .waiting:has(~ .at-settings, ~ * .at-settings) > .settings,
  .waiting:has(~ .at-filters, ~ * .at-filters) > .filters {
    display: block;
  }
}

/* Each row reaches the screen edges and scrolls sideways under them. The
   block padding is room for a corner dot, which the scrolling would cut off. */
.place {
  display: flex;
  align-items: center;
  gap: var(--phone-control-gap);
  min-width: 0;
  margin: calc(-1 * var(--corner-dot-overhang)) calc(-1 * var(--controls-inset, 0px));
  padding: var(--corner-dot-overhang) var(--phone-control-edge);
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scrollbar-width: none;
}

.place:not(:has(> .page-control > *)) {
  display: none;
}

.place > :deep(.page-control > *) {
  flex: 1 0 auto;
}

.top-row {
  display: flex;
  align-items: center;
  margin-inline: calc(-1 * var(--controls-inset, 0px));
}

.top-row > .place {
  flex: 1;
  margin-inline: 0;
}

.top-row > .dropdown {
  margin-right: var(--phone-control-edge);
}

.top-row > .place:not(:has(> .page-control > *)) ~ .dropdown {
  margin-left: auto;
}

.top-row:not(.has-menu, :has(.page-control > *)) {
  display: none;
}

.top-row.has-menu > .place {
  padding-right: var(--phone-control-gap);
}

/* An icon alone stays round. */
.place > :deep(.page-control > .control-btn:not(.with-text)) {
  flex: none;
}

/* The wide control takes the room; the others keep their own width. */
.top-row > .place:has(> .grow) > :deep(.page-control:not(.grow) > *),
.filters > :deep(.page-control > *) {
  flex: none;
}

.bar {
  position: sticky;
  bottom: 0;
  z-index: calc(var(--z-board-controls) + 1);
  justify-content: flex-end;
  margin-block: 0;
  padding-block: var(--spacing-md) var(--page-bar-pad-bottom);
  overflow: visible;
  background: var(--color-bg-primary);
  border-top: 1px solid var(--color-border-primary);
}

@media (max-width: 359px) {
  .bar {
    gap: var(--spacing-xs);
  }
}

/* Some browsers hold a fixed element inside an ancestor that has a
   container-type, so none may stand around the bar. */
.sheet-page .bar {
  position: fixed;
  right: 0;
  left: 0;
  z-index: calc(var(--z-sheet) + 1);
  height: var(--page-bar-height);
  margin: 0;
}

/* A disabled button would keep the press that closes the sheet to itself. */
.sheet-page .bar :deep(:disabled) {
  pointer-events: none;
}

.bar > :deep(.page-control > *) {
  flex: none;
}

/* The filled controls are the page's main actions, and share the bar. */
.bar :deep(.control-btn.solid) {
  flex: 1;
}

/* Two of them and four icons have to fit a phone 360px wide. */
.bar :deep(.control-btn.solid.with-text) {
  padding: 0 var(--spacing-xs);
}

/* An icon and its word need more room than a word alone. */
.bar:has(.solid.with-icon) :deep(.control-btn.solid) {
  flex-basis: auto;
}

/* Centered exactly, an icon and its word look too far right. */
.bar :deep(.control-btn.solid.with-icon) {
  padding: 0 var(--spacing-sm) 0 0;
}

.phone-controls :deep(:is(.control-btn, .toggle-chip, .pill)),
.bar :deep(.control-btn) {
  border-width: 1.5px;
}

.place :deep(.control-btn.with-text) {
  width: auto;
  padding: 0 var(--phone-control-padding);
  font-size: var(--phone-control-font-size);
}

.place :deep(.control-btn.with-text .btn-text) {
  display: inline;
}

.place :deep(.toggle-chip),
.place :deep(.toggle-chip-menu > *) {
  flex: 1;
  justify-content: center;
}

.place :deep(:is(.caret, .toggle-chip-arrow, .pill-caret)) {
  --caret-font-size: 0.85rem;
}

.place :deep(.dropdown .trigger) {
  width: 100%;
  min-width: 0;
  min-height: var(--phone-control-height);
  padding-block: 0;
  padding-left: var(--phone-control-padding);
  border-width: 1.5px;
  font-size: var(--phone-control-font-size);
}

/* A picked menu keeps the room of its clear button. */
.place :deep(.dropdown .trigger:not(.clearing)) {
  padding-right: var(--phone-control-padding);
}

.place :deep(:is(.search-trigger, .search-box)) {
  max-width: none;
  min-height: var(--phone-control-height);
  padding-block: 0;
  border-width: 1.5px;
  border-radius: 999px;
}

.place :deep(.search-trigger) {
  font-size: 0.9rem;
}

.place :deep(.segmented-picker),
.place :deep(.type-chip) {
  min-height: var(--phone-control-height);
}

.place :deep(.control-btn:disabled:not([aria-busy='true'])) {
  opacity: 0.5;
  cursor: default;
}

/* A label and its text field, as one pill. */
.place :deep(.control-field) {
  display: inline-flex;
  flex-direction: row;
  align-items: center;
  gap: var(--spacing-xs);
  height: var(--phone-control-height);
  padding: 0 var(--phone-control-padding);
  border: 1.5px solid var(--color-border-primary);
  border-radius: 999px;
  background: var(--color-bg-raised);
  color: var(--color-text-secondary);
  font-size: var(--phone-control-font-size);
  font-weight: var(--control-font-weight);
  white-space: nowrap;
}

.place :deep(.control-field:focus-within) {
  border-color: var(--color-primary);
}

.place :deep(.control-field input) {
  width: 2em;
  min-height: 0;
  padding: 0;
  border: 0;
  outline: none;
  background: none;
  color: var(--color-text-primary);
  font: inherit;
  font-size: max(1em, var(--field-min-font-size));
}

.menu {
  font-size: 0.9rem;
}

.menu-part {
  display: flex;
  flex-direction: column;
}

.menu-part > :deep(.page-control > *) {
  margin: 0;
}

.menu-part:not(:has(> .page-control > *)) {
  display: none;
}

.menu-part:has(> .page-control > *) ~ .menu-part:has(> .page-control > *) {
  margin-top: var(--spacing-xs);
  padding-top: var(--spacing-xs);
  border-top: 1px solid var(--color-border-light);
}

.note {
  max-width: 18rem;
  color: var(--color-text-secondary);
  font-size: 0.8rem;
  line-height: 1.45;
}

.note > :deep(.page-control > p) {
  padding: var(--spacing-sm) var(--spacing-md);
}
</style>
