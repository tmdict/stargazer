<script setup lang="ts">
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningBuffs from '@/content/rule/OpeningBuffs.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import words from './LilyMay.json'

const t = useNoteWords(words)
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet :title="t('guide-targeting')">
        <p>{{ t('battle-start') }}</p>
        <ul>
          <li>{{ t('first-ultimate') }}</li>
          <li>{{ t('several-ready') }}</li>
          <li>{{ t('no-target') }}</li>
        </ul>
      </SkillSnippet>
    </template>
    <template #ex>
      <SkillSnippet :title="t('interaction-detail')" collapsed>
        <p>{{ t('growth') }}</p>
        <p>{{ t('growth-opening') }}</p>
        <p>{{ t('non-permanent') }}</p>
        <p>{{ t('buff-timing') }}</p>
        <p>{{ t('area-buffs') }}</p>
        <p>{{ t('target') }}</p>
        <RuleOpeningBuffs />
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
