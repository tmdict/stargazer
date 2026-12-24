<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import GridSnippetRow from '@/components/grid/GridSnippetRow.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import { gridStyles } from './Grezhul.data'
import words from './Grezhul.json'

const t = useNoteWords(words)
</script>

<template>
  <SkillSnippets>
    <template #awakening>
      <SkillSnippet :title="t('guide-targeting')">
        <p>{{ t('search-order') }}</p>
        <p>{{ t('enemy-team') }}</p>
        <p>{{ t('melee-only') }}</p>
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.order" />
          <GridSnippet :grid-style="gridStyles.example" />
        </GridSnippetRow>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
