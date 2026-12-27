<script setup lang="ts">
/* Portraits with names on the Mechanics guide. A click opens the hero's card under
   the row; a hold or a right-click opens the skills, as on every hero icon. */

import { watch } from 'vue'

import CharacterIcon from '@/components/CharacterIcon.vue'
import TooltipCard from '@/components/ui/TooltipCard.vue'
import TooltipPopup from '@/components/ui/TooltipPopup.vue'
import { useHoverTooltip } from '@/composables/useHoverTooltip'
import type { CharacterType } from '@/lib/types/character'
import type { AppLocale } from '@/lib/types/i18n'
import type { TagPick } from '@/lib/types/skill'
import { curatedHeroName } from '@/utils/skillLabels'

const { heroes } = defineProps<{
  heroes: readonly CharacterType[]
  // The heroes a mechanic pointed at lights; null lights none.
  lit: ReadonlySet<CharacterType> | null
  // The tags a hero's skills open on.
  chipsFor: (hero: CharacterType) => TagPick[]
  // The lines a mouse resting on a hero shows.
  notesFor?: (hero: CharacterType) => { label: string; value: string }[]
  // The hero whose card, the default slot, is open.
  open: CharacterType | null
  lang: AppLocale
}>()

const emit = defineEmits<{
  show: [hero: CharacterType]
  point: [hero: CharacterType | null]
}>()

const { anchor, payload: hovered, onMouseEnter, onMouseLeave } = useHoverTooltip<CharacterType>()
// A hero that leaves the page from under the mouse gives no mouseleave.
watch(() => heroes, onMouseLeave)

const pointAt = (event: PointerEvent, hero: CharacterType): void => {
  if (event.pointerType === 'mouse') emit('point', hero)
}
</script>

<template>
  <div class="heroes" :class="{ lighting: lit }" @pointerleave="emit('point', null)">
    <!-- The portrait is the button; its click and the name's both reach here. -->
    <template v-for="hero in heroes" :key="hero.id">
      <div
        class="hero"
        :class="{ lit: lit?.has(hero), open: hero === open }"
        :data-hero="hero.name"
        @click="emit('show', hero)"
        @pointerenter="pointAt($event, hero)"
        @mouseenter="onMouseEnter($event, hero)"
        @mouseleave="onMouseLeave"
      >
        <CharacterIcon
          :character="hero"
          hide-tooltip
          inspectable
          :inspect-chips="chipsFor(hero)"
          :expanded="hero === open"
          :alt="curatedHeroName(hero.name, lang)"
        />
        <span class="name" aria-hidden="true">{{ curatedHeroName(hero.name, lang) }}</span>
      </div>
      <!-- The way to the card can lead over another hero. -->
      <div v-if="hero === open" class="card" @pointerenter="emit('point', null)"><slot /></div>
    </template>
    <TooltipPopup v-if="notesFor && anchor && hovered" :target-element="anchor">
      <template #content>
        <TooltipCard :rows="notesFor(hovered)" />
      </template>
    </TooltipPopup>
  </div>
</template>

<style scoped>
/* The card takes the row under its hero's, and `dense` lets the heroes after it
   fill up the row it follows. */
.heroes {
  display: grid;
  grid-auto-flow: dense;
  grid-template-columns: repeat(auto-fill, minmax(62px, 1fr));
  gap: 10px 4px;
}

.hero {
  --hero-icon-size: 42px;
  min-width: 0;
  text-align: center;
  cursor: pointer;
  transition: opacity var(--transition-fast);
}

.hero :deep(.character-display) {
  box-shadow: 0 0 0 2px #fff;
  cursor: pointer;
}

.name {
  display: block;
  margin-top: 5px;
  overflow: hidden;
  color: var(--reading-muted);
  font-size: 0.72rem;
  line-height: 1.2;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.hero.open {
  position: relative;
}

/* On the card's top border, so that the card reads as this hero's. */
.hero.open::after {
  position: absolute;
  right: 10px;
  bottom: -11px;
  left: 10px;
  height: 3px;
  border-radius: 3px;
  background: var(--color-accent);
  content: '';
}

.hero.open :deep(.character-display) {
  box-shadow: 0 0 0 3px var(--color-accent);
}

.hero.open .name {
  color: var(--reading-text);
  font-weight: 600;
}

/* Room around the card when it is scrolled into view: its hero's row above it, and
   on a phone the page's bar under it. */
.card {
  grid-column: 1 / -1;
  margin-inline: calc(-1 * var(--spacing-md));
  margin-bottom: var(--spacing-md);
  padding: var(--spacing-lg);
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: var(--radius-large);
  background: var(--dark-content-raised);
  scroll-margin: 92px 0 var(--spacing-lg);
}
@media (max-width: 768px) {
  .card {
    scroll-margin-bottom: calc(var(--page-bar-height) + var(--spacing-md));
  }
}

.lighting .hero {
  opacity: 0.18;
}

.lighting .hero.lit {
  opacity: 1;
}
</style>
