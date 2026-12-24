<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import { gridStyles } from './Perseus.data'
import words from './Perseus.json'

const t = useNoteWords(words)
</script>

<template>
  <SkillSnippets>
    <template #skill3>
      <SkillSnippet :title="t('temp-buff')">
        <p>{{ t('ground-buff') }}</p>
      </SkillSnippet>
    </template>
    <template #ex>
      <SkillSnippet :title="t('temp-buff')">
        <p>{{ t('temp-buff-definition') }}</p>
        <p>{{ t('two-buffs') }}</p>
      </SkillSnippet>
    </template>
    <template #ultimate>
      <SkillSnippet :title="t('interaction')">
        <p>{{ t('enemy-in-front') }}</p>
        <p>{{ t('map-5-tiles') }}</p>
        <GridSnippet :grid-style="gridStyles.mapV" />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
