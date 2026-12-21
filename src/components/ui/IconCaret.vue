<script setup lang="ts">
/* The dropdown arrow: a triangle drawn as a shape, so a flex parent centres it
   on the parent's box whatever the system font. It sits a little past that
   centre toward its point, where a triangle that narrows that way reads as
   centred. A parent sets its size with --caret-font-size. */

const { up = false } = defineProps<{ up?: boolean }>()
</script>

<template>
  <svg
    class="icon-caret"
    :class="{ up }"
    viewBox="0 0 2 1"
    aria-hidden="true"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M0 0H2L1 1Z" fill="currentColor" />
  </svg>
</template>

<style scoped>
.icon-caret {
  display: block;
  flex: none;
  width: 0.578em;
  height: 0.289em;
  font-size: var(--caret-font-size, 0.6rem);
  translate: 0 11%;
}

.icon-caret.up {
  rotate: 180deg;
  translate: 0 -11%;
}
</style>
