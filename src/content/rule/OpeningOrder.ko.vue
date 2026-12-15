<script setup lang="ts">
import GridSnippet from '@/components/grid/GridSnippet.vue'
import SkillRule from '@/components/skill/SkillRule.vue'
import { gridStyles } from './OpeningOrder.data'
</script>

<template>
  <SkillRule name="전투 시작 행동 순서">
    <p>
      전투 시작 시 유닛은 한 명씩 차례로 첫 행동을 합니다. 공격 측이 모두 행동한 뒤 수비 측이
      행동하며, 같은 진영에서는 앞쪽 타일부터 뒤쪽 타일 순서로 행동합니다. 메아리와 아티팩트 효과는
      영웅들의 첫 행동 이후에 적용됩니다.
    </p>
    <p>
      정확한 순서는 타일 번호를 따릅니다. 공격 측은 타일 번호가 가장 큰 타일부터 작은 타일 순서로,
      이어서 수비 측은 가장 작은 타일부터 큰 타일 순서로 행동합니다. 아래 그림은 맵 I에서의
      순서이며, 공격 측이 왼쪽 아래에 있습니다.
    </p>
    <GridSnippet :grid-style="gridStyles.order" />
  </SkillRule>
</template>
