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
          戦闘開始前、ホームズは自身の対称マスに「投影」を召喚します。予測分析の範囲は、対称マスとその周囲の6マスです。
        </p>
        <RuleSymmetricalTile />
        <GridSnippetRow>
          <GridSnippet :grid-style="gridStyles.fullArea" />
          <GridSnippet :grid-style="gridStyles.edgeArea" />
        </GridSnippetRow>
      </SkillSnippet>
      <SkillSnippet title-key="summon">
        <p>ホームズが戦闘開始前に召喚する「投影」は、召喚ユニットとして扱われます。</p>
      </SkillSnippet>
    </template>
    <template #skill2>
      <SkillSnippet title-key="guide-tile">
        <p>
          「事件現場」とは、「真相開示」の予測分析の範囲、つまりホームズの対称マスとその周囲の6マスのことです。
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
