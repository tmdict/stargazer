<script setup lang="ts">
interface Props {
  size?: number
  // A white edge, for a crown drawn without a disc behind it.
  outline?: boolean
}

withDefaults(defineProps<Props>(), {
  size: 24,
})

// The band carries on the slant of the outer points' sides, so with an edge
// each side reads as one straight line from its point to the bottom.
const POINTS = 'M3.2 8.2 7.6 12 12 4.6 16.4 12l4.4-3.8-1.5 8.4H4.7z'
const BAND = 'M4.93 17.9h14.14l-.48 2.7H5.41z'
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
  >
    <!-- The edge is a stroke laid under both pieces, so it also fills the gap
         between them; round at the points, square at the band's corners. -->
    <g v-if="outline" fill="none" stroke="#fff" stroke-width="3.3">
      <path stroke-linejoin="round" :d="POINTS" />
      <path stroke-linejoin="miter" :d="BAND" />
    </g>
    <path :d="POINTS" />
    <path :d="BAND" />
  </svg>
</template>
