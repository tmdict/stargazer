<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillSnippet from '@/components/skill/SkillSnippet.vue'
import SkillSnippets from '@/components/skill/SkillSnippets.vue'
import RuleSymmetricalTile from '@/content/rule/SymmetricalTile.vue'
import { gridStyles } from './Silvina.data'
</script>

<template>
  <SkillSnippets>
    <template #skill2>
      <SkillSnippet title-key="guide-targeting">
        <p>
          실비나는 먼저 자신의 대칭 타일을 확인합니다. 그 타일에 상대가 있으면 그 상대가 대상이
          됩니다.
        </p>
        <RuleSymmetricalTile />
        <p>
          대칭 타일이 비어 있으면, 그 타일에서 시계 방향 나선으로 넓혀 가며 가장 가까운 상대를
          찾습니다:
        </p>
        <ul>
          <li><strong>1번 고리:</strong> 바로 인접한 6칸</li>
          <li><strong>2번 고리:</strong> 거리 2의 12칸</li>
          <li>이후에도 같은 방식으로 이어집니다.</li>
        </ul>
        <GridSnippet :grid-style="gridStyles.main" />
        <p>
          아군 진영(상대를 노릴 때)은 오른쪽 위에서 시계 방향으로 돌고, 적군 진영(상대를 노릴 때)은
          왼쪽 아래에서 반시계 방향으로 돕니다 (180° 회전).
        </p>
      </SkillSnippet>
      <SkillSnippet title-key="interaction">
        <p>
          실비나는 순간이동하기 전에 목표를 정합니다. 도착했을 때 그 적이 선택 불가 상태라면, 도착
          타일에서 가장 가까운 선택 가능한 적을 대신 공격하며, 대미지와 스턴은 실제로 공격한 적에게
          적용됩니다.
        </p>
        <p>
          무적 상태일 뿐인 적은 목표가 바뀌지 않습니다. 대미지와 스턴의 적용 여부는 목표를 정한 뒤
          따로 판정합니다.
        </p>
      </SkillSnippet>
    </template>
  </SkillSnippets>
</template>
