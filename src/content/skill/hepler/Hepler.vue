<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import { gridStyles } from './Hepler.data'
import words from './Hepler.json'

const t = useNoteWords(words)
</script>

<template>
  <SkillSnippets>
    <template #ex>
      <SkillSnippet :title="t('guide-targeting')">
        <p>{{ t('search-order') }}</p>
        <p>{{ t('enemy-team') }}</p>
        <GridSnippet :grid-style="gridStyles.main" />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
