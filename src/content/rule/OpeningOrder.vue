<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillRule from '@/components/skill/SkillRule.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import { gridStyles } from './OpeningOrder.data'
import words from './OpeningOrder.json'

const t = useNoteWords(words)
</script>

<template>
  <SkillRule :name="t('name')">
    <p>{{ t('teams') }}</p>
    <p>{{ t('tile-numbers') }}</p>
    <GridSnippet :grid-style="gridStyles.order" />
  </SkillRule>
</template>
