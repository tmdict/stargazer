<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import words from './TaichiAgumon.json'

const t = useNoteWords(words)
</script>

<template>
  <SkillSnippets>
    <template #awakening>
      <SkillSnippet :title="t('energy-battery')">
        <p>{{ t('gabumon-energy') }}</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
