<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    미스터 칼라일은 <GuideHeroName slug="cecia" /> 영웅의 장비를 계승하며, 소환물이지만 일부 장비
    효과를 직접 발동시킬 수 있습니다. <GuideHeroName slug="cecia" /> 영웅이
    <DuelItemName name="grandmaster-crown" /> 장비를 착용하면 미스터 칼라일은 그 보너스를 주는 두
    번째 영웅으로 취급됩니다. 그렇다고 모든 효과가 그를 영웅으로 취급하는 것은 아닙니다.
  </p>
  <p>
    다른 아군이 착용한 <DuelItemName name="grandmaster-crown" /> 장비의 보너스는 받지 못합니다. 다른
    아군의 장비는 그가 등장하기 전에 대상을 정하는 것일 수 있으며, 정확한 원인은 확인되지
    않았습니다.
  </p>
  <p>
    <GuideHeroName slug="cecia" /> 영웅이 램프와 <DuelItemName name="grandmaster-crown" /> 장비를
    함께 가진 경우: 세시아는 자신의 15%와 미스터 칼라일의 15%를 더해 30%를 얻습니다. 미스터 칼라일은
    자신의 15%에 세시아가 얻은 30%를 계승해 45%를 얻습니다. 다른 신화 등급 영웅은 30%를 얻습니다.
    <DuelItemName name="decaying-ring" /> 장비와 비교할 때에는 이 계승분을 함께 계산하십시오.
  </p>
</template>
