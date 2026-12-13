<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    장비 효과가 적용되기 전에 이미 제어 면역 상태인 영웅은 행동불가 상태에 들어가지 않으므로, 이후의
    버프도 얻지 못합니다. <GuideHeroName slug="lily-may" />, <GuideHeroName slug="viperian" />,
    <GuideHeroName slug="damian" />, <GuideHeroName slug="pang" />,
    <GuideHeroName slug="ludovic" />, <GuideHeroName slug="sonja" /> 등이 해당합니다.
  </p>
  <p>
    장비 효과 이후에 얻는 제어 면역은 행동불가 상태를 일찍 끝내며, 착용자는 버프를 그대로 얻습니다.
    <GuideHeroName slug="ravion" /> 영웅의 임무 카드가 그렇고, 비영구 버프를 2개 이상 받으면 제어
    면역이 되는 <GuideHeroName slug="perseus" /> 영웅도 마찬가지입니다.
  </p>
  <p>
    제어 면역을 부여하는 아티팩트는 장비보다 나중에 적용되므로,
    <DuelItemName name="bloodlust-cleaver" />, <DuelItemName name="lethal-elixir" />,
    <DuelItemName name="proud-greaves" />, <DuelItemName name="dead-tide-sail" /> 등도 같은 방식으로
    버프를 얻게 해 줄 수 있습니다. 전열에 제어 면역을 부여하는 체험 카드
    <GuideHeroName slug="damian" /> 영웅도 마찬가지일 수 있습니다. 이 조합들은 아직 테스트되지
    않았습니다.
  </p>
</template>
