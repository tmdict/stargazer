<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="nerion" slot-key="ex" name="명계의 바다">
    <p>
      장비 효과는 첫 행동 순서대로 적용됩니다. 공격 측 네리온을 상대할 때 수비 측의
      <DuelItemName name="hunting-armor" />, <DuelItemName name="survivor" />,
      <DuelItemName name="peers-call" />, <DuelItemName name="bygone-cloak" />,
      <DuelItemName name="reclusive-sage" />, <DuelItemName name="grandmaster-crown" />,
      <DuelItemName name="decaying-ring" /> 장비는 대상을 보호하기에 늦습니다. 수비 측 네리온을
      상대할 때에는 이 장비들이 제대로 작동합니다.
    </p>
    <p>
      네리온 자신의 장비는 대미지에 반영됩니다. <DuelItemName name="mask-of-fury" />,
      <DuelItemName name="grandmaster-crown" /> 등이 그 예입니다. 아군이 착용하여 네리온에게 버프를
      주는 장비(예: <DuelItemName name="grandmaster-crown" />)는 착용자가 네리온보다 먼저 행동할
      때에만 반영됩니다.
    </p>
    <p>
      아티팩트 효과는 첫 행동 이후에 적용되므로, 어느 쪽의 아티팩트도 대체로 전투 시작 시의 익사
      표식을 막지 못합니다. <DuelItemName name="hymn-of-sacrifice" /> 효과가 그 예입니다.
      <DuelItemName name="bone-scroll" /> 효과는 예외입니다. 일반적인 아티팩트보다 먼저 적용되어
      트라이브 부족 대상을 구할 수 있습니다.
    </p>
  </DuelSkillPart>
</template>
