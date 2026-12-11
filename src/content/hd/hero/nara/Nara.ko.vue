<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="nara" slot-key="skill2" name="망령의 사슬">
    <p>
      명예의 결투에서는 공격 측이 먼저 첫 행동을 합니다. 따라서 공격 측 나라가 목표를 정할 때는 아직
      적용되지 않은 보호 효과가, 수비 측 나라가 목표를 정할 때는 이미 적용되어 있을 수 있습니다.
    </p>
    <p>
      그 시점에 따라 다음 효과가 영웅을 끌어당기기로부터 보호합니다:
      <GuideHeroName slug="ravion" /> 임무 카드, <DuelItemName name="proud-greaves" />,
      <DuelItemName name="lethal-elixir" />, <DuelItemName name="bloodlust-cleaver" />,
      <DuelItemName name="dead-tide-sail" />, 그리고 아티팩트로 안정 상태가 된
      <GuideHeroName slug="galahad" />. <DuelItemName name="peers-call" />,
      <DuelItemName name="bygone-cloak" /> 보호 효과가 나라의 확인 전에 적용되어 있으면 나라는 다른
      적을 선택합니다.
    </p>
    <p>
      <DuelItemName name="verdant-shoot" /> 효과를 받는 <GuideHeroName slug="pang" /> 역시 나라가
      목표를 정할 때에는 자신의 제어 면역을 유지합니다. 이 시점은 아티팩트 효과가 적용되기 전이기
      때문입니다. <GuideHeroName slug="silvina" /> 선제공격은 아티팩트 효과가 적용된 뒤에 도착하므로
      스턴이 적용될 수 있습니다.
    </p>
    <p>
      <DuelItemName name="lethal-elixir" />, <DuelItemName name="hymn-of-sacrifice" /> 효과도 나라를
      제어해 끌어당기기를 취소할 수 있습니다.
    </p>
    <p>
      명예의 결투에서는 스킬의 챔피언+ 효과가 에픽 등급부터 적용되므로, 에픽부터는 끌어당기기가
      끌려온 적의 활력과 최대 HP도 감소시킵니다.
    </p>
  </DuelSkillPart>
</template>
