<script setup lang="ts">
/* Portraits with names on the Mechanics guide. A click shows the hero's
   mechanics; a hold or a right-click opens the skills, as on every hero icon. */

import CharacterIcon from '@/components/CharacterIcon.vue'
import type { CharacterType } from '@/lib/types/character'
import type { AppLocale } from '@/lib/types/i18n'
import type { TagPick } from '@/lib/types/skill'
import { curatedHeroName } from '@/utils/skillLabels'

defineProps<{
  heroes: readonly CharacterType[]
  // The heroes a mechanic pointed at lights; null lights none.
  lit?: ReadonlySet<CharacterType> | null
  chipsFor?: (hero: CharacterType) => TagPick[]
  lang: AppLocale
}>()

const emit = defineEmits<{
  show: [hero: CharacterType]
  point: [hero: CharacterType | null]
}>()

const pointAt = (event: PointerEvent, hero: CharacterType): void => {
  if (event.pointerType === 'mouse') emit('point', hero)
}
</script>

<template>
  <div class="heroes" :class="{ lighting: lit }" @pointerleave="emit('point', null)">
    <!-- The portrait is the button; its click and the name's both reach here. -->
    <div
      v-for="hero in heroes"
      :key="hero.id"
      class="hero"
      :class="{ lit: lit?.has(hero) }"
      @click="emit('show', hero)"
      @pointerenter="pointAt($event, hero)"
    >
      <CharacterIcon
        :character="hero"
        hide-tooltip
        inspectable
        :inspect-chips="chipsFor?.(hero)"
        :alt="curatedHeroName(hero.name, lang)"
      />
      <span class="name" aria-hidden="true">{{ curatedHeroName(hero.name, lang) }}</span>
    </div>
  </div>
</template>

<style scoped>
.heroes {
  display: grid;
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

.lighting .hero {
  opacity: 0.18;
}

.lighting .hero.lit {
  opacity: 1;
}
</style>
