<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="nara" slot-key="skill2" name="망령의 사슬">
    <p>
      어느 진영이 먼저 행동하는지에 따라 다음 효과가 영웅을 끌어당기기로부터 보호합니다:
      <DuelItemName name="proud-greaves" />, <DuelItemName name="lethal-elixir" />,
      <DuelItemName name="bloodlust-cleaver" />, <DuelItemName name="dead-tide-sail" />, 그리고
      아티팩트로 안정 상태가 된 <GuideHeroName slug="galahad" />.
      <DuelItemName name="peers-call" />, <DuelItemName name="bygone-cloak" /> 보호 효과는 수비 측
      나라만 다른 적을 선택하게 합니다. 공격 측이 모두 행동한 뒤에 수비 측이 행동하므로, 공격 측
      나라는 대상을 바꾸지 않습니다.
    </p>
    <p>
      <DuelItemName name="verdant-shoot" /> 효과를 받는 <GuideHeroName slug="pang" /> 역시 나라가
      목표를 정할 때에는 자신의 제어 면역을 유지합니다. 이 시점은 아티팩트 효과가 적용되기 전이기
      때문입니다. <GuideHeroName slug="silvina" /> 선제공격은 아티팩트 효과가 적용된 뒤에 도착하므로
      스턴이 적용될 수 있습니다.
    </p>
    <p>
      <DuelItemName name="lethal-elixir" />, <DuelItemName name="hymn-of-sacrifice" /> 효과도 나라를
      제어해 끌어당기기를 취소할 수 있습니다. 시전할 때 제어 면역 상태인 나라는 두 효과 모두에
      영향받지 않습니다. 나라의 제어 면역이 아티팩트 효과보다 먼저 적용되기 때문입니다.
    </p>
    <p>
      명예의 결투에서는 각성의 힘 2레벨이 신화 등급부터 적용됩니다. 따라서 신화 등급 나라만 망령의
      사슬 시전 시 제어 면역 상태가 되고, 끌려온 적의 활력과 최대 HP를 감소시킵니다.
    </p>
  </DuelSkillPart>
</template>
