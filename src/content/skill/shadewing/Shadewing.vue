<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import words from './Shadewing.json'

const t = useNoteWords(words)
</script>

<template>
  <SkillSnippets>
    <template #skill3>
      <SkillSnippet :title="t('dot')">
        <p>{{ t('continuous-damage') }}</p>
        <p>{{ t('curse-bar') }}</p>
        <p>{{ t('counted-effects') }}</p>
      </SkillSnippet>
    </template>
    <template #awakening>
      <SkillSnippet :title="t('interaction')">
        <p>{{ t('drain-target') }}</p>
        <p>{{ t('icons') }}</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
