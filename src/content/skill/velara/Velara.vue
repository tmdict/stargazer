<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import words from './Velara.json'

const t = useNoteWords(words)
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet :title="t('temp-buff')">
        <p>{{ t('stat-transfer') }}</p>
      </SkillSnippet>
      <SkillSnippet :title="t('interaction')">
        <p>{{ t('haste-reduction') }}</p>
        <p>{{ t('haste-examples') }}</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
