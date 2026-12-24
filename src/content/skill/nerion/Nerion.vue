<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningInvincibility from '@/content/rule/OpeningInvincibility.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import words from './Nerion.json'

const t = useNoteWords(words)
</script>

<template>
  <SkillSnippets>
    <template #ex>
      <SkillSnippet :title="t('interaction')">
        <p>{{ t('opening-drowning') }}</p>
        <p>{{ t('opening-protection') }}</p>
        <RuleOpeningInvincibility />
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
