<script setup lang="ts">
/* Heroes or items with names on the Mechanics guide. A click opens the card of one under
   its row; a hold or a right-click opens the skills, as on every such icon. */

import { watch } from 'vue'

import CharacterIcon from '@/components/CharacterIcon.vue'
import SkillItemDisc from '@/components/skill/SkillItemDisc.vue'
import HoldRing from '@/components/ui/HoldRing.vue'
import TooltipCard from '@/components/ui/TooltipCard.vue'
import TooltipPopup from '@/components/ui/TooltipPopup.vue'
import { useHoverTooltip } from '@/composables/useHoverTooltip'
import { useLongPress } from '@/composables/useLongPress'
import type { Tagged } from '@/lib/mechanics'
import type { AppLocale } from '@/lib/types/i18n'
import type { TagPick } from '@/lib/types/skill'
import { clickOnKey } from '@/utils/keyboard'
import { entryKey, entryName, isItem, type MechanicEntry } from '@/utils/mechanicEntries'
import type { MechanicItem } from '@/utils/mechanicItems'
import { loadSkillItems } from '@/utils/skillItems'

const { entries, lang } = defineProps<{
  entries: readonly MechanicEntry[]
  // What a mechanic pointed at lights; null lights nothing.
  lit: ReadonlySet<Tagged> | null
  // The tags its skills open on.
  chipsFor: (entry: MechanicEntry) => TagPick[]
  // The lines a mouse resting on it shows.
  notesFor: (entry: MechanicEntry) => { label: string; value: string }[]
  // The one whose card, the default slot, is open.
  open: MechanicEntry | null
  lang: AppLocale
}>()

const emit = defineEmits<{
  show: [entry: MechanicEntry]
  read: [entry: MechanicEntry]
  point: [entry: MechanicEntry | null]
}>()

const { anchor, payload: hovered, onMouseEnter, onMouseLeave } = useHoverTooltip<MechanicEntry>()
// One that leaves the page from under the mouse gives no mouseleave.
watch(() => entries, onMouseLeave)

const { pressing, start, onContextMenu } = useLongPress<MechanicItem>((item) => {
  onMouseLeave()
  emit('read', item)
})

const pointAt = (event: PointerEvent, entry: MechanicEntry): void => {
  if (event.pointerType === 'mouse') emit('point', entry)
}
// Its notes, its card and its popup need the text.
const onEnter = (event: MouseEvent, entry: MechanicEntry): void => {
  onMouseEnter(event, entry)
  if (isItem(entry)) loadSkillItems(entry.kind, lang).catch(() => {})
}
</script>

<template>
  <div
    class="guide-icons entries"
    :class="{ 'guide-icons-lighting': lit, items: entries[0] && isItem(entries[0]) }"
    @pointerleave="emit('point', null)"
  >
    <!-- The picture is the button; its click and the name's both reach here. -->
    <template v-for="entry in entries" :key="entryKey(entry)">
      <div
        class="entry"
        :class="{ lit: lit?.has(entry), open: entry === open }"
        :data-entry="entryKey(entry)"
        @click="emit('show', entry)"
        @pointerenter="pointAt($event, entry)"
        @mouseenter="onEnter($event, entry)"
        @mouseleave="onMouseLeave"
      >
        <span
          v-if="isItem(entry)"
          class="picture inspectable"
          role="button"
          tabindex="0"
          :aria-expanded="entry === open"
          :aria-label="entryName(entry, lang)"
          @keydown="clickOnKey"
          @pointerdown="start($event, entry)"
          @contextmenu="onContextMenu($event, entry)"
        >
          <SkillItemDisc :image="entry.image" :backdrop="entry.backdrop" :cutout="entry.cutout" />
          <HoldRing v-if="pressing === entry" />
        </span>
        <CharacterIcon
          v-else
          :character="entry"
          hide-tooltip
          inspectable
          :inspect-chips="chipsFor(entry)"
          :expanded="entry === open"
          :alt="entryName(entry, lang)"
        />
        <span class="guide-icon-name name" aria-hidden="true">{{ entryName(entry, lang) }}</span>
      </div>
      <!-- The way to the card can lead over another one. -->
      <div v-if="entry === open" class="card" @pointerenter="emit('point', null)"><slot /></div>
    </template>
    <TooltipPopup v-if="anchor && hovered && notesFor(hovered).length" :target-element="anchor">
      <template #content>
        <TooltipCard :rows="notesFor(hovered)" />
      </template>
    </TooltipPopup>
  </div>
</template>

<style scoped>
/* The card takes the row under its icon's, and `dense` lets the icons after it
   fill up the row it follows. */
.entries {
  grid-auto-flow: dense;
}

.entry {
  min-width: 0;
  text-align: center;
  cursor: pointer;
  transition: opacity var(--transition-fast);
}

.entry :deep(.character-display) {
  box-shadow: 0 0 0 2px #fff;
  cursor: pointer;
}

.name {
  display: block;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.entry.open {
  position: relative;
}

/* An item's name shows in full, and a narrower column would break the longest
   words in two. */
.items {
  grid-template-columns: repeat(auto-fill, minmax(84px, 1fr));
}

.items .name {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  margin-inline: -2px;
  overflow-wrap: break-word;
  white-space: normal;
}

.picture {
  position: relative;
  display: grid;
  width: fit-content;
  margin: 0 auto;
  border-radius: 50%;
}

.entry.open .picture {
  box-shadow: 0 0 0 3px var(--color-accent);
}

/* On the card's top border, so that the card reads as this one's. */
.entry.open::after {
  position: absolute;
  right: 10px;
  bottom: -11px;
  left: 10px;
  height: 3px;
  border-radius: 3px;
  background: var(--color-accent);
  content: '';
}

.entry.open :deep(.character-display) {
  box-shadow: 0 0 0 3px var(--color-accent);
}

.entry.open .name {
  color: var(--reading-text);
  font-weight: 600;
}

/* Room around the card when it is scrolled into view: the picks and its icon's row
   above it, and on a phone the page's bar under it. */
.card {
  grid-column: 1 / -1;
  margin-inline: calc(-1 * var(--spacing-md));
  margin-bottom: var(--spacing-md);
  padding: var(--spacing-lg);
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: var(--radius-large);
  background: var(--dark-content-raised);
  scroll-margin: calc(var(--under-picks) + 80px) 0 var(--spacing-lg);
}
@media (max-width: 768px) {
  .card {
    scroll-margin-bottom: calc(var(--page-bar-height) + var(--spacing-md));
  }
}
</style>
