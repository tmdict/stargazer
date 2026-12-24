<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import words from './Gunnar.json'

const t = useNoteWords(words)
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet :title="t('guide-tile')">
        <p>{{ t('doomfield-buff') }}</p>
      </SkillSnippet>
      <SkillSnippet :title="t('interaction')">
        <p>{{ t('doomfield-end') }}</p>
        <p>{{ t('ally-range') }}</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
