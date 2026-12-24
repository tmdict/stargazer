<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import GridSnippetRow from '@/components/grid/GridSnippetRow.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import { gridStyles } from './Thane.data'
import words from './Thane.json'

const t = useNoteWords(words)
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet :title="t('guide-targeting')">
        <p>{{ t('column') }}</p>
        <p>{{ t('column-order') }}</p>
        <GridSnippet :grid-style="gridStyles.main" />
      </SkillSnippet>
      <SkillSnippet :title="t('guide-targeting-detail')" collapsed>
        <p>{{ t('opponents-fixed') }}</p>
        <p>{{ t('landing-tile') }}</p>
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.landingOwn" :caption="t('own-column')" />
          <GridSnippet :grid-style="gridStyles.landingLeft" :caption="t('left-column')" />
          <GridSnippet :grid-style="gridStyles.landingRight" :caption="t('right-column')" />
        </GridSnippetRow>
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.landingEnemyOwn" :caption="t('own-column')" />
          <GridSnippet :grid-style="gridStyles.landingEnemyLeft" :caption="t('left-column')" />
          <GridSnippet :grid-style="gridStyles.landingEnemyRight" :caption="t('right-column')" />
        </GridSnippetRow>
      </SkillSnippet>
      <SkillSnippet :title="t('interaction-detail')" collapsed>
        <p>{{ t('duel-holds-skills') }}</p>
        <p>{{ t('cast-in-progress') }}</p>
        <p>{{ t('evie-order') }}</p>
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
