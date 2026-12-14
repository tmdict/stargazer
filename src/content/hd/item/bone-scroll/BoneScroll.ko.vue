<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    <GuideHeroName slug="brutus" /> 영웅의 불굴, <DuelItemName name="hunting-armor" /> 장비, 그리고
    이 아티팩트는 모두 마지막 일격을 한 번 막아 줍니다. 불굴이 가장 먼저 발동합니다.
    <DuelItemName name="hunting-armor" /> 장비와 이 아티팩트가 함께 있으면 갑옷만 발동하고,
    아티팩트는 발동된 것으로 표시되지 않습니다. 따라서 둘을 함께 쓰는 것은 대체로 낭비입니다.
  </p>
  <p>
    신화 등급 영웅에게는 이 아티팩트의 보호 시간이 갑옷보다 길고, 신화 미만에서는 강화 효과의 에너지
    회복이 더 가치 있을 수 있습니다.
  </p>
  <p>
    <DuelItemName name="survivor" /> 장비는 이 아티팩트와 중첩됩니다.
    <DuelItemName name="survivor" /> 장비를 착용한 <GuideHeroName slug="brutus" /> 영웅의 발동
    순서는 불굴, <DuelItemName name="survivor" />, 그리고 이 아티팩트입니다.
  </p>
  <p>
    이 아티팩트는 일반적인 아티팩트보다 먼저 적용되므로, <GuideHeroName slug="nerion" /> 영웅이 전투
    시작 시 거는 익사 표식의 마지막 일격을 막을 수 있습니다. <GuideHeroName slug="cyran" /> 영웅의
    봉인으로도 막을 수 없습니다.
  </p>
</template>
