<script setup lang="ts">
import { ref } from 'vue'

import IconChevronRight from '@/components/ui/IconChevronRight.vue'

// A closed part that shows as its name and opens in place: a rule several
// heroes share, placed inside a hero's note, or a Glossary term's longer
// explanation. The text stays in the page while closed, hidden in the way a
// browser's find-in-page can still reach: a match opens the part.

defineProps<{ name: string }>()

const open = ref(false)
</script>

<template>
  <div class="skill-rule" :class="{ open }">
    <button type="button" class="skill-rule-toggle" :aria-expanded="open" @click="open = !open">
      <IconChevronRight class="skill-rule-mark" :size="12" aria-hidden="true" />
      <span class="skill-rule-name">{{ name }}</span>
    </button>
    <!-- The hidden box keeps its own margins and borders on screen, so it is a
         bare wrapper round the styled body. -->
    <div :hidden.attr="open ? undefined : 'until-found'" @beforematch="open = true">
      <div class="skill-rule-body"><slot /></div>
    </div>
  </div>
</template>

<style scoped>
.skill-rule-toggle {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  margin: -1px 0 0;
  padding: 9px var(--spacing-md) 9px 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  font-size: var(--reading-secondary-size);
  line-height: var(--reading-leading);
  text-align: left;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.skill-rule:not(.open) + .skill-rule .skill-rule-toggle {
  padding-top: 0;
}

.skill-rule-toggle:focus-visible {
  outline: none;
}

.skill-rule-toggle:focus-visible .skill-rule-name {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
  border-radius: 2px;
}

.skill-rule-mark {
  flex: none;
  color: var(--reading-muted);
  transition: transform 0.15s ease;
}

.skill-rule.open .skill-rule-mark {
  transform: rotate(90deg);
}

.skill-rule-name {
  font-weight: 500;
  opacity: var(--reading-text-opacity);
}

.skill-rule-body {
  margin: -3px 0 var(--spacing-xs) 5px;
  padding-left: 12px;
  border-left: 1px solid rgba(255, 255, 255, var(--dark-step-border));
}

.skill-rule-body :deep(:is(p, li)) {
  font-size: var(--reading-secondary-size);
  opacity: 0.8;
}
</style>
