<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import { gridStyles } from './Rowan.data'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="guide-targeting">
        <p>
          주변 2칸 이내에서 여러 아군의 에너지가 동시에 600보다 높으면, 에너지 포션은 가장 앞쪽에
          있는 아군, 즉 타일 번호가 가장 큰 아군이 사용합니다.
        </p>
        <p>로완이 적 팀일 때는 타일 번호가 가장 작은 아군이 먼저 사용합니다(180° 회전).</p>
        <GridSnippet :grid-style="gridStyles.main" />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
