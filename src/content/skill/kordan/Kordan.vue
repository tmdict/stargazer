<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningInvincibility from '@/content/rule/OpeningInvincibility.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import { gridStyles } from './Kordan.data'
import words from './Kordan.json'

const t = useNoteWords(words)
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet :title="t('temp-buff')">
        <p>{{ t('circle-buff') }}</p>
      </SkillSnippet>
      <SkillSnippet :title="t('interaction')">
        <p>{{ t('circle-artifacts') }}</p>
        <p>{{ t('circle-position') }}</p>
      </SkillSnippet>
      <SkillSnippet :title="t('guide-targeting')">
        <p>{{ t('opening-cast') }}</p>
        <p>{{ t('map-5-tiles') }}</p>
        <GridSnippet :grid-style="gridStyles.mapV" />
        <RuleOpeningInvincibility />
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
