<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import words from './Eryndor.json'

const t = useNoteWords(words)
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet :title="t('debuff')">
        <p>{{ t('stats') }}</p>
        <p>{{ t('one-per-ally') }}</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
