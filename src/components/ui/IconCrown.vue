<script setup lang="ts">
interface Props {
  size?: number
}

withDefaults(defineProps<Props>(), {
  size: 24,
})
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M3.2 8.2 7.6 12 12 4.6 16.4 12l4.4-3.8-1.5 8.4H4.7z" />
    <rect x="4.4" y="17.9" width="15.2" height="2.7" rx="1.1" />
  </svg>
</template>
