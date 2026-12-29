<script setup lang="ts">
/* The heading row of a skill, or of an item on a page that lists several: its
   name, or a link given in its place, with an item's picture before it and the
   tags after it. */

import SkillName from './SkillName.vue'
import { useI18nStore } from '@/stores/i18n'

const { level = 'h2' } = defineProps<{
  heading?: string
  slotTags?: string[]
  facts?: readonly string[]
  // An item's name is an h3, under its group's. The skills under that name are
  // h4 and take a quieter look.
  level?: 'h2' | 'h3' | 'h4'
}>()

// Tag labels are in the app locale, whatever language the heading is in.
const i18n = useI18nStore()
</script>

<template>
  <header
    v-if="heading || slotTags?.length || $slots.default"
    class="skill-section-header"
    :class="{ nested: level === 'h4' }"
  >
    <div v-if="heading || $slots.default" class="skill-section-name">
      <slot name="picture" />
      <SkillName :facts>
        <component :is="level" class="skill-section-heading">
          <slot>{{ heading }}</slot>
        </component>
      </SkillName>
    </div>
    <span v-if="slotTags?.length" class="skill-section-tags" :lang="i18n.currentLocale">
      <span v-for="label in slotTags" :key="label" class="skill-section-tag">{{ label }}</span>
    </span>
  </header>
</template>

<style scoped>
.skill-section-header {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin: 0 0 var(--spacing-sm);
  padding-bottom: var(--spacing-sm);
  border-bottom: 2px solid var(--color-border-primary);
}

/* Facts too long for the row wrap under the name, beside the picture. */
.skill-section-name {
  display: flex;
  align-items: center;
  gap: 10px;
}

.skill-section-heading {
  padding: 0;
  border-bottom: none;
  font-size: var(--reading-heading-size);
}

.skill-section-header.nested {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
}

.nested .skill-section-heading {
  color: var(--reading-text);
  font-size: var(--reading-secondary-size);
  font-weight: 600;
}

/* The heading's capitals sit about half a pixel below the middle of its line
   box, so centered tags read high; 1px of top margin moves them down half a
   pixel, onto the capitals' middle. */
.skill-section-tags {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 1px;
}

.skill-section-tag {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
  background: color-mix(in srgb, var(--color-accent) 18%, transparent);
  color: var(--color-accent);
}
</style>
