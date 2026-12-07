<script setup lang="ts">
import IconInfo from './IconInfo.vue'

// The placeholder of an empty page panel. On phones the page opens its bottom
// sheet from a click listener on it.
defineProps<{ tip: string }>()
</script>

<template>
  <div class="empty-state">
    <IconInfo :size="40" class="empty-icon" />
    <p class="empty-tip">{{ tip }}</p>
    <slot />
  </div>
</template>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 540px;
  padding-top: var(--spacing-2xl);
  text-align: center;
  color: rgba(255, 255, 255, 0.55);
}

.empty-icon {
  opacity: 0.4;
  margin-bottom: var(--spacing-md);
}

.empty-tip {
  margin: 0;
  font-size: 1rem;
  max-width: 320px;
}

@media (max-width: 768px) {
  .empty-state {
    cursor: pointer;
  }
}
</style>
