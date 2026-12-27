<script setup lang="ts">
/* The panel's side of a Skills page other than the heroes': the page's items as
   icons, each a link to its text, with the search and the filter by tag. Names
   are in the page's language, everything else in the site's. */

import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

import CharacterIcon from '@/components/CharacterIcon.vue'
import SkillSearchTrigger from '@/components/search/SkillSearchTrigger.vue'
import TagFilterChips from '@/components/TagFilterChips.vue'
import PageControls from '@/components/ui/PageControls.vue'
import PickerSearchRow from '@/components/ui/PickerSearchRow.vue'
import type { TagFilterChip } from '@/composables/useTagFilter'
import type { SkillKind } from '@/lib/skillKinds'
import { skillPath } from '@/lib/skillPath'
import type { SkillLocale } from '@/lib/types/i18n'
import { useI18nStore } from '@/stores/i18n'
import { itemName, type SkillItem } from '@/utils/skillItems'
import { duelHeroSources, groupItems } from '@/utils/skillKindWords'
import { heroDisplayName } from '@/utils/skillLabels'

const props = defineProps<{
  kind: SkillKind
  // The language of the page, which the names are in and a hero's link opens.
  lang: SkillLocale
  // The items the filter leaves.
  items: readonly SkillItem[]
  // The item the address links to.
  linked: string
  chips: readonly TagFilterChip[]
  picked: readonly string[]
}>()

const emit = defineEmits<{ toggle: [tag: string] }>()

const i18n = useI18nStore()
const route = useRoute()

const groups = computed(() => groupItems(props.items, i18n.currentLocale))
const heroSources = computed(() =>
  props.kind === 'hd-units' ? duelHeroSources(i18n.currentLocale) : [],
)
</script>

<template>
  <div class="kind-panel">
    <PageControls>
      <PickerSearchRow>
        <SkillSearchTrigger />
      </PickerSearchRow>

      <TagFilterChips :chips :picked @toggle="emit('toggle', $event)" />

      <div class="icon-groups">
        <section v-for="group in groups" :key="group.title" class="icon-group">
          <h3 v-if="group.title" class="seasonal-title">{{ group.title }}</h3>
          <div class="seasonal-cells" :lang>
            <RouterLink
              v-for="item in group.items"
              :key="item.slug"
              :to="{ hash: `#${item.slug}`, query: route.query }"
              class="seasonal-cell"
              :class="{ linked: item.slug === linked }"
            >
              <span class="round-icon" :style="{ background: item.backdrop }">
                <img
                  v-if="item.image"
                  :src="item.image"
                  alt=""
                  :class="{ cutout: item.cutout }"
                  loading="lazy"
                  decoding="async"
                  draggable="false"
                />
              </span>
              <span class="seasonal-cell-name">
                {{ itemName(item, lang, i18n.currentLocale) }}
              </span>
            </RouterLink>
          </div>
        </section>

        <section v-for="source in heroSources" :key="source.title" class="icon-group">
          <h3 class="seasonal-title">{{ source.title }}</h3>
          <div class="seasonal-cells" :lang>
            <RouterLink
              v-for="hero in source.heroes"
              :key="hero.id"
              :to="skillPath(lang, hero.name)"
              class="seasonal-cell"
            >
              <CharacterIcon :character="hero" in-link hide-tooltip show-outfit alt="" />
              <span class="seasonal-cell-name">{{ heroDisplayName(hero.name, lang) }}</span>
            </RouterLink>
          </div>
        </section>
      </div>
    </PageControls>
  </div>
</template>

<style scoped>
.kind-panel {
  display: flex;
  flex-direction: column;
  gap: var(--picker-row-gap);
}

.seasonal-cell {
  text-decoration: none;
  cursor: pointer;
}

.seasonal-cell .round-icon {
  margin-top: var(--spacing-xs);
  transition: transform var(--transition-fast);
}

.seasonal-cell:hover .round-icon {
  transform: scale(1.05);
}

.round-icon img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.round-icon img.cutout {
  object-fit: contain;
}

.linked .seasonal-cell-name {
  color: var(--color-primary);
}
</style>
