<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import words from './Cyran.json'

const t = useNoteWords(words)
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet :title="t('interaction')">
        <p>{{ t('animations') }}</p>
        <p>{{ t('same-animation') }}</p>
        <p>{{ t('first-hit') }}</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
