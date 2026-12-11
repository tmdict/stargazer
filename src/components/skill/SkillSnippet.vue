<script setup lang="ts">
import { computed, inject } from 'vue'

import { loadAppLocales } from '@/utils/localeLoader'
import { SkillLangKey } from './snippetKeys'

// Callout wrapper inside a hero's snippet file. `titleKey` / `bodyKey` resolve
// against `src/locales/app/<key>.json` using the lang injected by
// <SkillSections>; use them for reusable boilerplate (the per-category
// "guide-*" titles, the "temp-buff-definition" note) so shared copy lives in
// one place. Slot paragraphs follow the shared body because they qualify it.

const props = defineProps<{
  title?: string
  titleKey?: string
  bodyKey?: string
}>()

const lang = inject(
  SkillLangKey,
  computed(() => 'en' as const),
)

const resolvedTitle = computed(() => {
  if (props.titleKey) {
    return loadAppLocales()[props.titleKey]?.[lang.value] ?? props.titleKey
  }
  return props.title ?? ''
})

const resolvedBody = computed(() => {
  if (!props.bodyKey) return ''
  return loadAppLocales()[props.bodyKey]?.[lang.value] ?? props.bodyKey
})
</script>

<template>
  <section class="skill-snippet" :lang>
    <h3 v-if="resolvedTitle" class="skill-snippet-title">{{ resolvedTitle }}</h3>
    <div class="skill-snippet-body">
      <p v-if="resolvedBody">{{ resolvedBody }}</p>
      <slot />
    </div>
  </section>
</template>

<style scoped>
.skill-snippet {
  margin-top: var(--spacing-sm);
  padding: var(--spacing-sm) var(--spacing-md);
  border-left: 3px solid color-mix(in srgb, var(--color-accent) 40%, transparent);
  background: rgba(140, 185, 180, 0.04);
  border-radius: 0 4px 4px 0;
}

.skill-snippet-title {
  margin: 0 0 var(--spacing-xs);
  padding: 0;
  border-bottom: none;
}

.skill-snippet-title,
.skill-snippet-body :deep(.skill-snippet-label) {
  font-size: var(--reading-small-size);
  font-weight: 600;
  color: var(--color-accent);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.skill-snippet-body :deep(p) {
  margin: 0;
}

.skill-snippet-body :deep(p + p) {
  margin-top: var(--spacing-xs);
}
</style>
