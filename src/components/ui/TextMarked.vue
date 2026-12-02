<script setup lang="ts">
// Text with its search hits marked.
import type { TextPiece } from '@/utils/searchHighlight'

defineProps<{ pieces: readonly TextPiece[] }>()
</script>

<template>
  <template v-for="(piece, i) in pieces" :key="i">
    <mark v-if="piece.marked">{{ piece.text }}</mark>
    <template v-else>{{ piece.text }}</template>
  </template>
</template>

<style scoped>
mark {
  background: color-mix(in srgb, var(--color-primary) 15%, transparent);
  color: var(--color-primary);
  padding: 1px 3px;
  border-radius: 4px;
}
</style>
