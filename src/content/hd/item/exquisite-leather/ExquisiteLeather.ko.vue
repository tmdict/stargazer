<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
</script>

<template>
  <p>
    이 장비의 초기 에너지는 전투 시작과 동시에 궁극기를 시전하기에는 늦게 적용됩니다.
    <GuideHeroName slug="hugin" /> 영웅은 자신의 에너지 600에 이 장비의 250,
    <GuideHeroName slug="thador" /> 영웅이 주는 350을 더하면 에너지가 가득 차고도 남지만,
    <GuideHeroName slug="eironn" /> 영웅이나 <GuideHeroName slug="thador" /> 영웅과 함께하는
    <GuideHeroName slug="shakir" /> 영웅처럼 전투 시작과 동시에 시전하지는 못합니다. 일찍 시전하기는
    하지만 시작 직후는 아닙니다.
  </p>
</template>
