<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    이 세 아티팩트는 영웅뿐 아니라 소환물에게도 버프를 줍니다. 영웅을 대상으로 하는 모든 장비와
    아티팩트가 그런 것은 아닙니다.
  </p>
  <p>
    아군이 쓰러지면 영웅은 <DuelItemName name="fragrant-bag" /> 효과의 버프를 잃지만, 소환물은
    그대로 유지할 수 있습니다.
  </p>
</template>
