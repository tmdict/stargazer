<script setup lang="ts">
/* A hero's portrait, or its name where there is none to show: a hero can join
   the hero list before its portrait ships, and a portrait can fail to load.
   Classes and attributes go to whichever of the two is drawn. */

import { ref, watch } from 'vue'

const { src } = defineProps<{ src: string; name: string }>()

const failed = ref(false)
watch(
  () => src,
  () => (failed.value = false),
)
</script>

<template>
  <img v-if="src && !failed" :src :alt="name" @error="failed = true" />
  <span v-else class="portrait-name">{{ name }}</span>
</template>

<style scoped>
.portrait-name {
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  line-height: 1.15;
  overflow-wrap: anywhere;
  color: #333;
  text-shadow:
    -1px -1px 0 #fff,
    1px -1px 0 #fff,
    -1px 1px 0 #fff,
    1px 1px 0 #fff,
    0 0 3px #fff;
}
</style>
