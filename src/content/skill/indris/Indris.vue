<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import words from './Indris.json'

const t = useNoteWords(words)
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet :title="t('interaction')">
        <p>{{ t('three-arrows') }}</p>
        <p>{{ t('energy') }}</p>
        <p>{{ t('arrow-buffs') }}</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
