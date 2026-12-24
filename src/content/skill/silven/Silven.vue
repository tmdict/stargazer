<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningBuffs from '@/content/rule/OpeningBuffs.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import words from './Silven.json'

const t = useNoteWords(words)
</script>

<template>
  <SkillSnippets>
    <template #ex>
      <SkillSnippet :title="t('interaction')">
        <p>{{ t('opening-cast') }}</p>
        <p>{{ t('lily-may-bait') }}</p>
        <RuleOpeningBuffs />
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
