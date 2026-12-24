<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import words from './Phraesto.json'

const t = useNoteWords(words)
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet :title="t('summon')">
        <p>{{ t('first-clone') }}</p>
      </SkillSnippet>
    </template>
    <template #ex>
      <SkillSnippet :title="t('summon')">
        <p>{{ t('illusion') }}</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
