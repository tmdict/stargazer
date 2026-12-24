<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import words from './Orion.json'

const t = useNoteWords(words)
</script>

<template>
  <SkillSnippets>
    <template #skill3>
      <SkillSnippet :title="t('temp-buff')">
        <p>{{ t('temp-buff-definition') }}</p>
        <p>{{ t('supporter-once') }}</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
