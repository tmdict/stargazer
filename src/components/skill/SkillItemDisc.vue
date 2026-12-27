<script setup lang="ts">
/* A unit's or an item's picture in the guide's round frame. A cut-out, which
   has a shape of its own, is fitted inside the frame and may sit on its tier's
   backdrop; any other picture fills it. */

import GuideDisc from '@/components/guide/GuideDisc.vue'

defineProps<{ image?: string; backdrop?: string; cutout?: boolean; size?: number }>()
</script>

<template>
  <GuideDisc :size :backdrop>
    <span v-if="cutout" class="cutout">
      <img v-if="image" :src="image" alt="" loading="lazy" draggable="false" />
    </span>
    <img v-else-if="image" :src="image" alt="" loading="lazy" draggable="false" />
  </GuideDisc>
</template>

<style scoped>
.cutout {
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
}

.cutout img {
  width: 92%;
  height: 92%;
  object-fit: contain;
}
</style>
