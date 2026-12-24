<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import { gridStyles } from './Hugin.data'
import words from './Hugin.json'

const t = useNoteWords(words)
</script>

<template>
  <SkillSnippets>
    <template #skill3>
      <SkillSnippet :title="t('temp-buff')">
        <p>{{ t('sigil-buff') }}</p>
      </SkillSnippet>
      <SkillSnippet :title="t('interaction')">
        <p>{{ t('outside-battlefield') }}</p>
        <p>{{ t('outside-tiles') }}</p>
        <GridSnippet :grid-style="gridStyles.offField" />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
