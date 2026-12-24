<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import GridSnippetRow from '@/components/grid/GridSnippetRow.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleOpeningOrder from '@/content/rule/OpeningOrder.vue'
import { useNoteWords } from '@/components/skill/useNoteWords'
import { gridStyles } from './Peggy.data'
import words from './Peggy.json'

const t = useNoteWords(words)
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet :title="t('summon')">
        <p>{{ t('guard-order') }}</p>
        <p>{{ t('taken-tiles') }}</p>
        <GridSnippet :grid-style="gridStyles.order" />
      </SkillSnippet>
      <SkillSnippet :title="t('interaction-detail')" collapsed>
        <p>{{ t('guards-as-targets') }}</p>
        <p>{{ t('kordan-perseus') }}</p>
        <p>{{ t('never-picked') }}</p>
        <p>{{ t('guards-as-bait') }}</p>
        <p>{{ t('kordan-placements') }}</p>
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.kordanMap1" :caption="t('map-1')" />
          <GridSnippet :grid-style="gridStyles.kordanMap3" :caption="t('map-3')" />
          <GridSnippet :grid-style="gridStyles.kordanMap4Tile24" :caption="t('map-4')" />
          <GridSnippet :grid-style="gridStyles.kordanMap4Tile28" :caption="t('map-4')" />
          <GridSnippet :grid-style="gridStyles.kordanMap4Tile8Near" :caption="t('map-4')" />
          <GridSnippet :grid-style="gridStyles.kordanMap4Tile8Far" :caption="t('map-4')" />
          <GridSnippet :grid-style="gridStyles.kordanMap5Tile21" :caption="t('map-5')" />
          <GridSnippet :grid-style="gridStyles.kordanMap5Tile16" :caption="t('map-5')" />
          <GridSnippet :grid-style="gridStyles.kordanMap5Tile18" :caption="t('map-5')" />
        </GridSnippetRow>
        <p>{{ t('perseus-maps') }}</p>
        <p>{{ t('front-tile-ally') }}</p>
        <GridSnippet :grid-style="gridStyles.sideMap4" />
        <p>{{ t('behind-wall') }}</p>
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.wallMap2" />
          <GridSnippet :grid-style="gridStyles.wallMap2OneFree" />
        </GridSnippetRow>
        <RuleOpeningOrder />
      </SkillSnippet>
    </template>
    <template #awakening>
      <SkillSnippet :title="t('summon')">
        <p>{{ t('bonus-count') }}</p>
        <p>{{ t('untargetable') }}</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
