<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import words from './SmokeyMeerky.json'

const t = useNoteWords(words)
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet :title="t('guide-targeting')">
        <p>{{ t('aroma-buff') }}</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
