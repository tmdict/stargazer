<script setup lang="ts">
/* An info mark as a ring with an i heavier than the ring, IconHelpSmall's
   weights, for a place where IconInfo's solid disc would stand out too much. */

const { size = 24 } = defineProps<{ size?: number }>()
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-linecap="round"
  >
    <circle cx="12" cy="12" r="10" stroke-width="1.75" />
    <path d="M12 11v5.6" stroke-width="2.4" />
    <path d="M12 7.2h.01" stroke-width="2.8" />
  </svg>
</template>
