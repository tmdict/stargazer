<script setup lang="ts">
import { computed, inject } from 'vue'

import SkillRule from '@/components/skill/SkillRule.vue'
import { SkillLangKey } from '@/components/skill/snippetKeys'
import { loadAppLocales, loadGlossaryLocales } from '@/utils/localeLoader'

// The text is the Glossary's own entry, so the two cannot drift apart.

const lang = inject(
  SkillLangKey,
  computed(() => 'en' as const),
)

const name = computed(() => loadAppLocales()['symmetrical-tile'][lang.value])
const description = computed(() => loadGlossaryLocales().symmetrical.description?.[lang.value])
</script>

<template>
  <SkillRule :name>
    <p>{{ description }}</p>
  </SkillRule>
</template>
