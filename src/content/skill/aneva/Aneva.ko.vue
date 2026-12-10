<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleSymmetricalTile from '@/content/rule/SymmetricalTile.vue'
import { gridStyles } from './Aneva.data'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="guide-targeting">
        <p>
          사슬 가시는 최초 시전 시 아네바의 대칭 타일에 가장 가까운 상대를 대상으로 합니다. 전투
          시작 시 소환하는 처형대도 같은 방식으로 대상을 고릅니다.
        </p>
        <RuleSymmetricalTile />
        <p>
          대칭 타일이 비어 있으면, 그 타일에서 고리를 하나씩 넓혀 가며 가장 가까운 상대를 찾습니다:
        </p>
        <ul>
          <li><strong>1번 고리:</strong> 바로 인접한 6칸</li>
          <li><strong>2번 고리:</strong> 거리 2의 12칸</li>
          <li>이후에도 같은 방식으로 이어집니다.</li>
        </ul>
        <p>같은 고리 안에서는 가장 뒤에 있는 상대가 먼저이며, 타일 번호로 정해집니다:</p>
        <ul>
          <li><strong>아군 진영 아네바:</strong> 타일 번호가 큰 순서대로.</li>
          <li><strong>적군 진영 아네바:</strong> 타일 번호가 작은 순서대로 (180° 회전).</li>
        </ul>
        <GridSnippet :grid-style="gridStyles.main" />
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
