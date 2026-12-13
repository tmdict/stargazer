<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    <DuelItemName name="companionship" /> 장비는 착용자의 일반 공격 거리를 1칸으로 줄이고,
    <DuelItemName name="viridian-reach" /> 효과는 20칸으로 바꿉니다. 원거리 영웅이 둘 다 받으면
    아티팩트의 효과가 우선합니다. 아티팩트가 장비보다 나중에 적용되기 때문입니다.
  </p>
  <p>이 결과는 적용 순서에 따른 것이며, 공격 거리가 바뀌는 모든 경우에 통하는 규칙은 아닙니다.</p>
</template>
