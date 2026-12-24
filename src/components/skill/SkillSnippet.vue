<script setup lang="ts">
import { computed, ref } from 'vue'

import IconChevronRight from '@/components/ui/IconChevronRight.vue'
import { useNoteLang } from './snippetKeys'

// The box a note sits in. A `collapsed` note is a long one: it starts as its
// title alone and opens in place. Its text stays in the page while closed,
// hidden in the way a browser's find-in-page can still reach: a match opens the
// note.

const props = defineProps<{
  title?: string
  collapsed?: boolean
}>()

const open = ref(false)

const lang = useNoteLang()

// The button that opens a closed note is its title, so a note without one
// stays open.
const closable = computed(() => props.collapsed && !!props.title)
</script>

<template>
  <section class="skill-snippet" :class="{ collapsed: closable, open }" :lang>
    <h3 v-if="title" class="skill-snippet-title">
      <button
        v-if="closable"
        type="button"
        class="skill-snippet-toggle"
        :aria-expanded="open"
        @click="open = !open"
      >
        {{ title }}
        <IconChevronRight class="skill-snippet-mark" :size="12" aria-hidden="true" />
      </button>
      <template v-else>{{ title }}</template>
    </h3>
    <div
      class="skill-snippet-body"
      :hidden.attr="!closable || open ? undefined : 'until-found'"
      @beforematch="open = true"
    >
      <slot />
    </div>
  </section>
</template>

<style scoped>
.skill-snippet {
  margin-top: var(--spacing-sm);
  padding: var(--spacing-sm) var(--spacing-md);
  border-left: 3px solid color-mix(in srgb, var(--color-accent) 40%, transparent);
  background: rgba(140, 185, 180, 0.04);
  border-radius: 0 4px 4px 0;
}

.skill-snippet-title {
  margin: 0 0 var(--spacing-xs);
  padding: 0;
  border-bottom: none;
}

.skill-snippet-title,
.skill-snippet-body :deep(.skill-snippet-label) {
  font-size: var(--reading-small-size);
  font-weight: 600;
  color: var(--color-accent);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.skill-snippet.collapsed:not(.open) .skill-snippet-title {
  margin-bottom: 0;
}

.skill-snippet-toggle {
  display: flex;
  align-items: center;
  gap: 8px;
  width: calc(100% + 2 * var(--spacing-md));
  margin: calc(-1 * var(--spacing-sm)) calc(-1 * var(--spacing-md));
  padding: var(--spacing-sm) var(--spacing-md);
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  letter-spacing: inherit;
  text-transform: inherit;
  text-align: left;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.skill-snippet.open .skill-snippet-toggle {
  margin-bottom: calc(-1 * var(--spacing-xs));
  padding-bottom: var(--spacing-xs);
}

.skill-snippet-toggle:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: -2px;
  border-radius: 2px;
}

.skill-snippet-mark {
  flex: none;
  color: var(--reading-muted);
  transition: transform 0.15s ease;
}

.skill-snippet.open .skill-snippet-mark {
  transform: rotate(90deg);
}

.skill-snippet-body :deep(p) {
  margin: 0;
}

.skill-snippet-body :deep(p + p) {
  margin-top: var(--spacing-xs);
}
</style>
