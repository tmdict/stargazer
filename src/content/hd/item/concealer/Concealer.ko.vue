<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    <DuelItemName name="gaze" />, <DuelItemName name="concealer" /> 두 장비의 설명은 모두 대칭
    위치를 말하지만 가리키는 타일이 다릅니다. <DuelItemName name="gaze" /> 장비는 양 진영을 나누는
    경계선을 기준으로 한 거울 대칭 타일을, <DuelItemName name="concealer" /> 장비는 점대칭 위치, 즉
    필드의 중심을 기준으로 착용자의 정반대에 있는 타일을 가리킵니다.
  </p>
  <p>
    착용자가 제어 면역 상태인지는 <DuelItemName name="concealer" /> 장비의 발동 여부를 결정하지
    않습니다. 발동하는 영웅: <GuideHeroName slug="silvina" />, <GuideHeroName slug="nara" />,
    <GuideHeroName slug="hugin" />, <DuelItemName name="bloodlust-cleaver" /> 효과를 받는
    <GuideHeroName slug="brutus" />, <DuelItemName name="misery-lamp" /> 효과를 받는
    <GuideHeroName slug="cecia" />, 그리고 순간이동은 하지 않는 <GuideHeroName slug="lily-may" />.
    발동하지 않는 영웅: <GuideHeroName slug="ravion" />, <GuideHeroName slug="igor" />,
    <GuideHeroName slug="callan" />, <GuideHeroName slug="ludovic" />,
    <GuideHeroName slug="damian" />, 그리고 <DuelItemName name="speed-seed" /> 효과를 받는
    <GuideHeroName slug="ulmus" />.
  </p>
  <p>
    필드에 <GuideHeroName slug="velara" /> 영웅의 마법진이 있을 때에도 발동하지 않으며, 이는 버그로
    보입니다.
  </p>
  <p>
    <DuelItemName name="concealer" /> 장비는 착용자와 인접한 타일에 아군이 없어야 하고 가격도 비싸서
    잘 구매하지 않습니다. 체험 보상으로 나왔을 때 가장 쓸모가 있습니다.
  </p>
</template>
