<script setup lang="ts">
/* The + of a "+" tier, the dot of a plain one and the dash of a tier with no EX
   weapon. Drawn in one box, so they line up whatever the font: its own + and
   dash sit below the middle of its digits. The host sets the size. */
defineProps<{ mark: 'plus' | 'dot' | 'dash' }>()
</script>

<template>
  <svg viewBox="0 0 8 8" fill="currentColor" aria-hidden="true">
    <path v-if="mark === 'plus'" d="M3.25 0h1.5v3.25H8v1.5H4.75V8h-1.5V4.75H0v-1.5h3.25z" />
    <circle v-else-if="mark === 'dot'" cx="4" cy="4" r="1.6" />
    <path v-else d="M0 3.25h8v1.5H0z" />
  </svg>
</template>
