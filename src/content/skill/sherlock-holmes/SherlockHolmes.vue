<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import GridSnippetRow from '@/components/grid/GridSnippetRow.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleSymmetricalTile from '@/content/rule/SymmetricalTile.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import { gridStyles } from './SherlockHolmes.data'
import words from './SherlockHolmes.json'

const t = useNoteWords(words)
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet :title="t('guide-targeting')">
        <p>{{ t('simulation') }}</p>
        <RuleSymmetricalTile />
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.fullArea" />
          <GridSnippet :grid-style="gridStyles.edgeArea" />
        </GridSnippetRow>
      </SkillSnippet>
      <SkillSnippet :title="t('summon')">
        <p>{{ t('projection') }}</p>
      </SkillSnippet>
    </template>
    <template #skill2>
      <SkillSnippet :title="t('guide-tile')">
        <p>{{ t('crime-scene') }}</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
