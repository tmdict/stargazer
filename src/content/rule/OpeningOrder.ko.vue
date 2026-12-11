<script setup lang="ts">
import SkillRule from '@/components/skill/SkillRule.vue'
</script>

<template>
  <SkillRule name="전투 시작 행동 순서">
    <p>
      전투 시작 시 유닛은 한 명씩 차례로 첫 행동을 합니다. 한 진영이 모두 행동한 뒤 상대 진영이
      행동하며, 같은 진영에서는 앞쪽 타일부터 뒤쪽 타일 순서로 행동합니다.
    </p>
  </SkillRule>
</template>
