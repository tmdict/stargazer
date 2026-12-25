<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import NoteText from '@/components/skill/NoteText.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningInvincibility from '@/content/rule/OpeningInvincibility.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import { gridStyles } from './Nerion.data'
import words from './Nerion.json'

const t = useNoteWords(words)
</script>

<template>
  <SkillSnippets>
    <template #ex>
      <SkillSnippet :title="t('guide-targeting')">
        <p>{{ t('grid-rows') }}</p>
        <p>{{ t('same-row-rearmost') }}</p>
        <p>{{ t('rearmost') }}</p>
        <ul>
          <li><NoteText :text="t('ally-team')" /></li>
          <li><NoteText :text="t('enemy-team')" /></li>
        </ul>
        <GridSnippet :grid-style="gridStyles.main" />
      </SkillSnippet>
      <SkillSnippet :title="t('interaction')">
        <p>{{ t('opening-drowning') }}</p>
        <p>{{ t('opening-protection') }}</p>
        <RuleOpeningInvincibility />
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
