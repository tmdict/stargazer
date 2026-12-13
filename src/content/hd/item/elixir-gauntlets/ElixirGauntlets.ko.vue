<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
</script>

<template>
  <p>
    실드가 항상 반영되는 것은 아닙니다. <GuideHeroName slug="tilaya" /> 영웅은 전투 내내 자신에게
    실드를 부여해도 이 장비의 치유가 전혀 발생하지 않을 수 있습니다. 전투 시작 직후 영웅 자신의
    스킬로 부여되는 실드는 장비 효과가 적용되기 전에 생겨 반영되지 않을 수 있습니다.
  </p>
  <p>
    <GuideHeroName slug="hugin" /> 영웅이 <GuideHeroName slug="tilaya" /> 영웅에게 주는 실드와
    <GuideHeroName slug="antandra" /> 영웅이 다른 아군에게 주는 실드는 반영됩니다. 치유는
    <GuideHeroName slug="damian" /> 영웅이 제작한 토이카에게도 적용될 수 있습니다.
  </p>
  <p>실드가 생길 때 반영되는지, 소모될 때 반영되는지는 아직 확인되지 않았습니다.</p>
</template>
