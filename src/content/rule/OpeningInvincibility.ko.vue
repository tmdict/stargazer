<script setup lang="ts">
import SkillRule from '@/components/skill/SkillRule.vue'
</script>

<template>
  <SkillRule name="전투 시작 무적">
    <p>
      전투 시작과 함께 영웅을 무적 또는 선택 불가 상태로 만드는 효과는 다음 두 시점 중 하나에
      적용됩니다:
    </p>
    <ul>
      <li>
        <strong>모든 유닛이 행동하기 전</strong> (예: 조르아, 다미안): 적군이 첫 행동을 할 때 이미
        보호받고 있습니다.
      </li>
      <li>
        <strong>영웅 자신의 첫 행동 시</strong> (예: 윙, 이브): 먼저 행동하는 적군의 효과는 여전히
        닿을 수 있습니다.
      </li>
    </ul>
  </SkillRule>
</template>
