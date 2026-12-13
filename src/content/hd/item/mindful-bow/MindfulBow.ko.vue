<script setup lang="ts">
import GuideHeroName from '@/components/guide/GuideHeroName.vue'
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    이 장비가 추가로 발사하는 미사일은 일반 공격이 아닙니다. 착용자나 명중한 영웅에게 에너지를 주지
    않으며, 일반 공격 횟수를 세는 효과에도 반영되지 않습니다.
    <DuelItemName name="astral-rain" /> 효과가 그 예입니다.
  </p>
  <p>
    예를 들어 미사일이 <GuideHeroName slug="lucca" /> 영웅에게 명중해도 에너지는 변하지 않습니다.
  </p>
</template>
