<script setup lang="ts">
/* One hero on the Mechanics guide: the mechanics of each skill, each a chip
   that picks it. */

import { computed } from 'vue'

import GuidePortrait from '@/components/guide/GuidePortrait.vue'
import FilterChip from '@/components/ui/FilterChip.vue'
import { ENERGY_KEY, totalEnergy } from '@/lib/mechanics'
import { effectTags, TAG_PINS, type TagVocabulary } from '@/lib/tags'
import type { CharacterType } from '@/lib/types/character'
import type { AppLocale } from '@/lib/types/i18n'
import {
  appLabel,
  curatedHeroName,
  gameLabel,
  mechanicLabel,
  modifierLabel,
  pinLabel,
} from '@/utils/skillLabels'

const props = defineProps<{
  hero: CharacterType
  vocabulary: TagVocabulary
  // Whether going back leads to a selection.
  hasPicks: boolean
  lang: AppLocale
}>()

const emit = defineEmits<{
  add: [key: string]
  back: []
  read: []
}>()

const label = (key: string): string => appLabel(key, props.lang)

const facts = computed(() =>
  [
    gameLabel(props.hero.faction, props.lang),
    gameLabel(props.hero.class, props.lang),
    `${label(ENERGY_KEY)} ${totalEnergy(props.hero)}`,
  ].join(' · '),
)

const skills = computed(() =>
  TAG_PINS.map((pin) => ({
    pin,
    tags: effectTags(props.hero.tags, props.vocabulary, pin).map(({ tag, mods }) => ({
      tag,
      // A tag whose name includes its modifier says it once.
      note: props.vocabulary.get(tag)?.solo
        ? undefined
        : mods.map((mod) => modifierLabel(mod, tag, props.lang)).join(', '),
    })),
  })).filter(({ tags }) => tags.length > 0),
)
</script>

<template>
  <div>
    <div class="head">
      <GuidePortrait :slug="hero.name" :lang :size="60" />
      <div>
        <h2>{{ curatedHeroName(hero.name, lang) }}</h2>
        <p class="reading-meta">{{ facts }}</p>
      </div>
    </div>
    <p class="hint">
      {{ label(skills.length > 0 ? 'mechanics-of-hero' : 'mechanics-of-hero-none') }}
    </p>
    <section v-for="skill in skills" :key="skill.pin" class="skill">
      <h3>{{ pinLabel(skill.pin, lang) }}</h3>
      <div class="chips">
        <FilterChip
          v-for="{ tag, note } in skill.tags"
          :key="`${tag}:${note}`"
          dark
          :label="mechanicLabel(tag, lang)"
          :note
          @click="emit('add', tag)"
        />
      </div>
    </section>
    <div class="actions">
      <button type="button" class="action" @click="emit('back')">
        {{ label(hasPicks ? 'mechanics-back-picks' : 'mechanics-back-all') }}
      </button>
      <button type="button" class="action" @click="emit('read')">
        {{ label('mechanics-read-skills') }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.head {
  display: flex;
  align-items: center;
  gap: var(--spacing-lg);
}

.head h2,
.head p {
  margin: 0;
  padding: 0;
  border: none;
}

.hint {
  font-size: var(--reading-secondary-size);
}

.skill {
  display: grid;
  grid-template-columns: 116px minmax(0, 1fr);
  gap: 8px 12px;
  padding: 10px 0;
  border-top: 1px solid rgba(255, 255, 255, 0.12);
}

.skill h3 {
  margin: 0;
  font-size: var(--reading-secondary-size);
}

.chips {
  --chip-dark-font-size: 0.8rem;
  display: flex;
  flex-wrap: wrap;
  align-items: start;
  gap: 6px;
}

.chips :deep(.chip) {
  white-space: normal;
  text-align: start;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-sm);
  margin-top: var(--spacing-lg);
}

.action {
  min-height: 36px;
  padding: 0 15px;
  border: 1px solid color-mix(in srgb, var(--color-accent) 45%, transparent);
  border-radius: 999px;
  background: none;
  color: var(--color-accent);
  font: inherit;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
}

.action:hover {
  background: color-mix(in srgb, var(--color-accent) 10%, transparent);
}

@media (max-width: 768px) {
  .skill {
    grid-template-columns: minmax(0, 1fr);
  }

  .chips {
    --chip-dark-padding-block: 6px;
  }
}
</style>
