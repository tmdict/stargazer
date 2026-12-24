<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import words from './Tephesia.json'

const t = useNoteWords(words)
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet :title="t('temp-buff')">
        <p>{{ t('bloodlust') }}</p>
      </SkillSnippet>
    </template>
    <template #ex>
      <SkillSnippet :title="t('temp-buff')">
        <p>{{ t('bloodlust-aura') }}</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
