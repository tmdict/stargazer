<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'

const t = useNoteWords()
</script>

<template>
  <SkillSnippets>
    <template #skill3>
      <SkillSnippet :title="t('temp-buff')">
        <p>{{ t('temp-buff-definition') }}</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
