<script setup lang="ts">
/* The top of a Skills page and of a hero's or an item's popup: the title, in the
   language of the text, and the chips that filter the text by tag, in the site's, with
   the way to the Mechanics guide after them. A click beside the chips clears the ones
   picked. */

import { computed, nextTick, useTemplateRef } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'

import SkillName from './SkillName.vue'
import type { HeaderChip } from '@/composables/useTagChips'
import { useI18nStore } from '@/stores/i18n'
import { interpolate } from '@/utils/interpolate'

const {
  resettable,
  facts = [],
  chips,
  guide,
  more = 0,
  unfold,
} = defineProps<{
  title: string
  facts?: readonly string[]
  chips: readonly HeaderChip[]
  // Whether a pick filters the text, which a click here would clear.
  resettable: boolean
  // What the Mechanics guide opens on. Absent on the guide itself.
  guide?: RouteLocationRaw
  // How many mechanics have no chip here.
  more?: number
  // Brings their chips in, and gives the place of the first.
  unfold?: () => number
}>()

const emit = defineEmits<{ toggle: [index: number]; clear: [] }>()

const i18n = useI18nStore()
// With no chip before it, the last one has nothing to add to.
const moreLabel = computed(() => {
  const key = chips.length > 0 ? 'mechanics-more' : 'mechanics-count'
  return interpolate(i18n.t(`app.${more === 1 ? `${key}-one` : key}`), { n: more })
})
const root = useTemplateRef<HTMLElement>('root')

// A click on a link follows it, and goes on to the popup, which closes.
function onClick(event: MouseEvent) {
  if (event.target instanceof Element && event.target.closest('a')) return
  if (resettable) emit('clear')
}

// The button leaves the page, so the focus goes to the first chip it brought.
async function bringMore() {
  const first = unfold?.() ?? 0
  await nextTick()
  root.value
    ?.querySelectorAll<HTMLElement>('button.skill-chip')
    [first]?.focus({ preventScroll: true })
}
</script>

<template>
  <div ref="root" class="skill-header" :class="{ resettable }" @click="onClick">
    <div class="skill-title-row">
      <SkillName class="skill-title-name" :facts>
        <h1>{{ title }}</h1>
      </SkillName>
      <div v-if="$slots.locale" class="skill-locale" @click.stop>
        <slot name="locale" />
      </div>
    </div>

    <div class="skill-chips" :lang="i18n.currentLocale">
      <button
        v-for="(chip, index) in chips"
        :key="chip.key"
        type="button"
        class="skill-chip"
        :class="{ 'is-active': chip.active }"
        @click.stop="emit('toggle', index)"
      >
        {{ chip.label }}
      </button>
      <RouterLink v-if="guide" class="skill-chip more" :to="guide">
        {{ more > 0 ? moreLabel : i18n.t('app.mechanics-guide') }}
      </RouterLink>
      <button v-else-if="more > 0" type="button" class="skill-chip more" @click.stop="bringMore">
        {{ moreLabel }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.skill-header.resettable {
  cursor: pointer;
}

.skill-title-row {
  display: flex;
  align-items: flex-start;
  gap: var(--spacing-md);
}

.skill-title-name {
  margin-bottom: var(--spacing-md);
}

.skill-locale {
  flex: none;
  margin-left: auto;
}

.skill-chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-xs);
  margin-bottom: var(--spacing-md);
  padding-bottom: var(--spacing-sm);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.skill-chip {
  padding: 4px 12px;
  border-radius: 999px;
  border: 1px solid color-mix(in srgb, var(--color-accent) 40%, transparent);
  background: transparent;
  color: var(--color-accent);
  font-size: 12px;
  line-height: 1.4;
  cursor: pointer;
  transition:
    background-color 0.15s,
    color 0.15s;
}

.skill-chip.more {
  border-style: dashed;
  text-decoration: none;
}

.skill-chip:hover {
  background: color-mix(in srgb, var(--color-accent) 10%, transparent);
}

.skill-chip.is-active {
  background: var(--color-accent-active);
  color: #fff;
  border-color: var(--color-accent-active);
}
</style>
