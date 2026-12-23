<script setup lang="ts">
/* The page's column of lists, in the Formation engine rules page's groups,
   each with how many heroes it holds and who reads it, and a dot when
   the visitor changed it, the site changed it since, or it breaks a rule. */

import { computed } from 'vue'

import { answerLink } from '@/composables/useDropdown'
import { useListEditor, useListWords } from './useListEditor'

const { current } = defineProps<{ current: string }>()

const emit = defineEmits<{ go: [name: string] }>()

const editor = useListEditor()
const { t, listName, readersLine, groupLists } = useListWords()

const groups = computed(() => groupLists(editor.names.value))

const dots = computed(() => [
  { look: 'mine', label: t('lists-dot-mine'), on: editor.isChanged },
  { look: 'theirs', label: t('lists-dot-site'), on: editor.isSiteChanged },
  {
    look: 'bad',
    label: t('lists-dot-broken'),
    on: (name: string): boolean => editor.problems.value[name]!.length > 0,
  },
])
const dotsOf = (name: string) => dots.value.filter((dot) => dot.on(name))
const legend = computed(() =>
  dots.value.filter((dot) => dot.look !== 'bad' || editor.names.value.some(dot.on)),
)

const readers = (name: string): string =>
  readersLine(
    name,
    editor.parentsOf(name).map((parent) => parent.list),
  )

const go = (event: MouseEvent, name: string): void => answerLink(event, () => emit('go', name))
</script>

<template>
  <div class="lists-index">
    <template v-for="group in groups" :key="group.key">
      <h3>
        {{ group.label }} <span>{{ group.names.length }}</span>
      </h3>
      <a
        v-for="name in group.names"
        :key="name"
        :href="`#${name}`"
        class="item"
        :aria-current="current === name ? 'true' : undefined"
        @click="go($event, name)"
      >
        <span class="name">
          <span class="text">{{ listName(name) }}</span>
          <i
            v-for="dot in dotsOf(name)"
            :key="dot.look"
            class="lists-dot"
            :class="dot.look"
            role="img"
            :aria-label="dot.label"
            :title="dot.label"
          />
        </span>
        <span class="count">{{ editor.layouts.value[name]!.total }}</span>
        <span class="readers">{{ readers(name) }}</span>
      </a>
    </template>
    <p class="legend">
      <span v-for="dot in legend" :key="dot.look"
        ><i class="lists-dot" :class="dot.look" />{{ dot.label }}</span
      >
    </p>
  </div>
</template>

<style scoped>
.lists-index {
  padding: 8px;
  font-family: var(--font-ui);
  color: var(--reading-text);
}

h3 {
  display: flex;
  justify-content: space-between;
  margin: 10px 8px 4px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--reading-muted);
}

h3 span {
  letter-spacing: 0;
}

.item {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 0 8px;
  padding: 6px 8px;
  border-radius: var(--radius-medium);
  font-weight: normal;
  color: inherit;
  text-decoration: none;
}

.item:hover {
  background: var(--field-dark-background);
  color: inherit;
}

.item[aria-current='true'] {
  background: var(--color-primary-tint-strong);
}

.name {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  font-size: 14px;
  font-weight: 600;
}

.text {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.count {
  font-size: 13px;
  color: var(--reading-muted);
}

.readers {
  grid-column: 1 / -1;
  overflow: hidden;
  font-size: 12px;
  white-space: nowrap;
  text-overflow: ellipsis;
  color: var(--reading-muted);
}

.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 2px 12px;
  margin: 10px 8px 4px;
  font-size: 12px;
  line-height: 1.5;
  color: var(--reading-muted);
}

.legend span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
</style>
