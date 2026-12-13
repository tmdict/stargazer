<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
import DuelSkillPart from '@/components/hd/DuelSkillPart.vue'
</script>

<template>
  <DuelSkillPart hero="silvina" slot-key="skill2" name="선제공격">
    <p>적군 실비나의 선제공격에 대응하는 방법:</p>
    <ul>
      <li>
        <GuideHeroName slug="brutus" /> 또는 <DuelItemName name="hunting-armor" /> 착용 영웅으로
        공격을 받아 내거나, <GuideHeroName slug="thador" />, <GuideHeroName slug="pang" /> 같은
        튼튼한 영웅 쪽으로 유도합니다.
      </li>
      <li>
        급속이 같으면 공격 측 실비나가 먼저 공격하므로, 이런 대결을 위해 실비나 카드를 남겨 두는
        것이 도움이 됩니다. <DuelItemName name="mask-of-fury" /> 효과나 아티팩트의 급속으로 순서를
        뒤집을 수 있습니다.
      </li>
      <li>
        <GuideHeroName slug="eironn" />의 폭풍의 포효, <DuelItemName name="lethal-elixir" /> 효과를
        받는 <GuideHeroName slug="smokey-meerky" />, 또는
        <DuelItemName name="hymn-of-sacrifice" /> 2레벨의 스턴으로 공격을 끊을 수 있습니다.
      </li>
    </ul>
  </DuelSkillPart>
</template>
