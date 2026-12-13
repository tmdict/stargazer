<script setup lang="ts">
import SkillRule from '@/components/skill/SkillRule.vue'
</script>

<template>
  <SkillRule name="제어 면역이 막는 효과">
    <p>제어 면역은 제어 효과만 막는 것이 아니지만, 모든 해로운 효과를 막는 것도 아닙니다.</p>
    <p>
      강제 이동, 이동 속도와 급속과 공격 속도의 감소, 에너지 손실도 막을 수 있습니다. 적이 제어 면역
      상태인 유닛의 에너지를 흡수하면 그 유닛은 에너지를 잃지 않지만, 적은 그대로 에너지를 얻습니다.
    </p>
    <p>그 밖의 디버프, 버프 제거(급속 버프 포함), 궁극기 시전을 막는 효과는 막지 못합니다.</p>
    <p>
      스킬 설명에 제어 면역을 무시한다고 적혀 있으면 예외입니다. 한 보스의 공격 속도 감소 효과가 그
      예입니다.
    </p>
  </SkillRule>
</template>
