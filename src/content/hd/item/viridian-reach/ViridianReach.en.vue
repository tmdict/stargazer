<script setup lang="ts">
import DuelItemName from '@/components/hd/DuelItemName.vue'
</script>

<template>
  <p>
    <DuelItemName name="companionship" /> cuts its carrier's normal attack range to 1 tile, and
    <DuelItemName name="viridian-reach" /> sets it to 20 tiles. On a ranged hero with both, the
    artifact wins, because artifacts take effect after equipment.
  </p>
  <p>The result follows from that order. It is not a rule for every change of range.</p>
</template>
