<script setup lang="ts">
import { ref, watch } from 'vue'

import SkillReader from '@/components/skill/SkillReader.vue'
import SkillsSelection from '@/components/SkillsSelection.vue'
import BottomSheet from '@/components/ui/BottomSheet.vue'
import type { SkillLocale } from '@/lib/types/i18n'
import { useGameDataStore } from '@/stores/gameData'
import { SPLIT_MIN_WIDTH, TABLET_MAX_WIDTH } from '@/utils/breakpoints'

const props = defineProps<{
  // null on the /skills index (empty reader); a hero slug on a skill page.
  slug: string | null
  // Skill-text language: the route prefix on skill pages, the effective
  // preference on the /skills index. Chrome labels come from the store.
  lang: SkillLocale
}>()

// initializeContentData (unlike initializeData) runs during SSG too, so the
// hero list's crawlable skill links pre-render into the static HTML.
const gameDataStore = useGameDataStore()
gameDataStore.initializeContentData()

// The picker repeated on every baked hero page would be most of each page and
// of the build's time, so those pages bake its links as plain hero names and
// the browser draws the picker in their place.
const namesOnly = import.meta.env.SSR && props.slug !== null

// Mobile: the hero list is a pull-up sheet. It opens on the empty /skills index,
// stays peeked on a hero page (so it doesn't cover the reader), and collapses
// when navigating to a hero. Tapping the empty reader re-reveals it.
const expanded = ref(false)
const sheet = ref<InstanceType<typeof BottomSheet> | null>(null)
// Keyed on slug AND lang: a search result can land on the same hero in
// another language, which should collapse the sheet like any navigation.
watch(
  () => [props.slug, props.lang] as const,
  ([slug], [previousSlug]) => {
    if (slug === null && previousSlug !== null) sheet.value?.expand()
    else expanded.value = false
    // Narrow-desktop stacked layout only: the hero list sits below the reader, so
    // selecting a hero leaves the user scrolled past the content. Jump back to
    // the top to reveal it. Side-by-side (>= SPLIT_MIN_WIDTH) keeps the reader
    // in view, and the mobile sheet (<= TABLET_MAX_WIDTH) collapses to reveal
    // it, so both skip the scroll.
    if (!slug || typeof window === 'undefined') return
    const isMobileSheet = window.matchMedia(`(max-width: ${TABLET_MAX_WIDTH}px)`).matches
    const isSideBySide = window.matchMedia(`(min-width: ${SPLIT_MIN_WIDTH}px)`).matches
    if (!isMobileSheet && !isSideBySide) window.scrollTo(0, 0)
  },
)
</script>

<template>
  <main>
    <div class="skills-layout">
      <SkillReader class="skills-reader" :slug :lang @empty-click="sheet?.expand()" />
      <BottomSheet ref="sheet" v-model:expanded="expanded" :initial-expanded="!slug">
        <SkillsSelection
          :characters="gameDataStore.characters"
          :link-locale="lang"
          :current-slug="slug"
          :names-only
        />
      </BottomSheet>
    </div>
  </main>
</template>

<style scoped>
.skills-layout {
  display: flex;
  flex-direction: column;
  gap: var(--stack-gap);
  width: 100%;
}

@media (min-width: 1220px) {
  .skills-layout {
    flex-direction: row;
    align-items: flex-start;
  }
  .skills-layout > .skills-reader {
    flex: 0 0 660px;
    width: 660px;
  }
}

@media (min-width: 1600px) {
  .skills-layout > .skills-reader {
    flex-basis: 860px;
    width: 860px;
  }
}

@media (min-width: 1920px) {
  .skills-layout > .skills-reader {
    flex-basis: 960px;
    width: 960px;
  }
}

@media (max-width: 768px) {
  main {
    padding-bottom: var(--bottom-sheet-clearance);
  }
}
</style>
