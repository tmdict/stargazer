<script setup lang="ts">
/* A game sentence, its numbers and keywords in the skill text's styles. A
   keyword gets no glossary pop-up: this is for cards that already are one. */

import { computed } from 'vue'

import { HIGHLIGHT_RE, splitHighlightToken } from '@/utils/textHighlight'

const { text } = defineProps<{ text: string }>()

// Splitting on the token pattern leaves each token's inside at an odd index.
const segments = computed(() =>
  text
    .split(HIGHLIGHT_RE)
    .map((part, i) => (i % 2 ? { token: true, ...splitHighlightToken(part) } : { label: part })),
)
</script>

<template>
  <div class="highlighted-text">
    <template v-for="(segment, i) in segments" :key="i"
      ><span v-if="'token' in segment" :class="segment.key ? 'skill-keyword' : 'skill-highlight'">{{
        segment.label
      }}</span
      ><template v-else>{{ segment.label }}</template></template
    >
  </div>
</template>

<style scoped>
.highlighted-text {
  white-space: pre-line;
}
</style>
