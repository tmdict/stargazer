<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import { gridStyles } from './Callan.data'
import words from './Callan.json'

const t = useNoteWords(words)
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet :title="t('guide-tile')">
        <p>{{ t('radius') }}</p>
        <GridSnippet :grid-style="gridStyles.main" />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
