<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import GridSnippetRow from '@/components/grid/GridSnippetRow.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleSymmetricalTile from '@/content/rule/SymmetricalTile.vue'
import { gridStyles } from './SherlockHolmes.data'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="guide-targeting">
        <p>
          战斗开始前，福尔摩斯会在他的对称格子召唤“投影”。推演范围为他的对称格子及其周围的6个格子。
        </p>
        <RuleSymmetricalTile />
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.fullArea" />
          <GridSnippet :grid-style="gridStyles.edgeArea" />
        </GridSnippetRow>
      </SkillSnippet>
      <SkillSnippet title-key="summon">
        <p>福尔摩斯在战斗开始前召唤的“投影”视为召唤物。</p>
      </SkillSnippet>
    </template>
    <template #skill2>
      <SkillSnippet title-key="guide-tile">
        <p>“犯罪现场”即“真相昭示”推演的范围：他的对称格子及其周围的6个格子。</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
