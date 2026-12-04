<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { gridStyles } from './SherlockHolmes.data'
</script>

<template>
  <SkillSnippets>
    <template #ultimate>
      <SkillSnippet title-key="guide-targeting">
        <p>
          전투 시작 전에 셜록 홈즈는 자신의 대칭 타일(맵 중심을 기준으로 반대편에 있는 타일)에
          투영을 소환합니다. 추리 범위는 대칭 타일과 그 주변 6칸입니다.
        </p>
        <div style="text-align: center">
          <GridSnippet :grid-style="gridStyles.fullArea" layout="inline" />
          <GridSnippet :grid-style="gridStyles.edgeArea" layout="inline" />
        </div>
      </SkillSnippet>
      <SkillSnippet title-key="summon">
        <p>셜록 홈즈가 전투 시작 전에 소환하는 투영은 소환물로 취급됩니다.</p>
      </SkillSnippet>
    </template>
    <template #skill2>
      <SkillSnippet title-key="guide-tile">
        <p>범죄 현장은 진상 폭로의 추리 범위, 즉 대칭 타일과 그 주변 6칸입니다.</p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
