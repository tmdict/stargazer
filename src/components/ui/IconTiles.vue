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
    fill="none"
    stroke="currentColor"
    stroke-width="1.9"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <path d="M6.6 4.95l3.51 2.03v4.05l-3.51 2.03-3.51-2.03V6.98z" />
    <path d="M13.87 4.95l3.51 2.03v4.05l-3.51 2.03-3.51-2.03V6.98z" />
    <path d="M10.23 11.25l3.51 2.03v4.05l-3.51 2.03-3.51-2.03v-4.05z" />
    <path d="M17.5 11.25l3.51 2.03v4.05l-3.51 2.03-3.51-2.03v-4.05z" />
  </svg>
</template>
