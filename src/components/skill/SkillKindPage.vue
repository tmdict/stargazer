<script setup lang="ts">
/* The reader's side of a Skills page that lists every phantimal, artifact or
   Honor Duel item with its full text. Titles, names and text are in the page's
   language; the facts beside a name are in the site's, as on a hero's page. */

import { computed, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

import SkillDuelLink from './SkillDuelLink.vue'
import SkillItemDisc from './SkillItemDisc.vue'
import SkillItemText from './SkillItemText.vue'
import SkillKeywordTooltip from './SkillKeywordTooltip.vue'
import SkillReaderHeader from './SkillReaderHeader.vue'
import SkillSectionHeader from './SkillSectionHeader.vue'
import CharacterIcon from '@/components/CharacterIcon.vue'
import SkillLocaleMenu from '@/components/ui/SkillLocaleMenu.vue'
import type { HeaderChip } from '@/composables/useTagChips'
import { guidePath } from '@/lib/guide'
import { inMenus } from '@/lib/mechanics'
import {
  guideTabQuery,
  isDuelKind,
  skillGroupOf,
  skillKindPath,
  type SkillKind,
} from '@/lib/skillKinds'
import { skillPath } from '@/lib/skillPath'
import { headingTags } from '@/lib/tags'
import type { SkillLocale } from '@/lib/types/i18n'
import { useI18nStore } from '@/stores/i18n'
import { setupSkillKindContentMeta } from '@/utils/contentMeta'
import { itemTextParts } from '@/utils/itemText'
import { itemName, skillItems, type SkillItem } from '@/utils/skillItems'
import { duelHeroSources, groupItems, skillPageTitle } from '@/utils/skillKindWords'
import { heroDisplayName, tagPickLabel } from '@/utils/skillLabels'
import { getSkillLanguage } from '@/utils/skillLocale'
import { itemVocabulary } from '@/utils/tagData'

import '@/styles/content.css'

const props = defineProps<{
  kind: SkillKind
  lang: SkillLocale
  // The items the chips leave.
  items: readonly SkillItem[]
  // The item the address links to.
  linked: string
  chips: readonly HeaderChip[]
  resettable: boolean
}>()

const emit = defineEmits<{ toggle: [index: number]; clear: [] }>()

setupSkillKindContentMeta(props.kind, props.lang, (lang) => skillPageTitle(props.kind, lang))

const i18n = useI18nStore()
const route = useRoute()

const language = computed(() => getSkillLanguage(props.lang))
const title = computed(() => skillPageTitle(props.kind, props.lang))
const groups = computed(() => groupItems(props.items, props.lang))
const heroSources = computed(() => (props.kind === 'hd-units' ? duelHeroSources(props.lang) : []))

// The text is on hand before the page opens (the route's guard), unless its
// download failed. Honor Duel's items come with theirs.
const failed = computed(() => !language.value || (isDuelKind(props.kind) && !props.items.length))

const vocabulary = computed(() => itemVocabulary(skillItems(props.kind)))
// The page's mechanics without a chip, whatever its filter leaves.
const more = computed(() => [...vocabulary.value.keys()].filter((tag) => !inMenus(tag)).length)
const tagLabels = ({ tags }: SkillItem): string[] =>
  headingTags(tags ?? {}, vocabulary.value)
    .filter(({ tag }) => inMenus(tag))
    .map((label) => tagPickLabel(label, i18n.currentLocale))

const articleEl = ref<HTMLElement | null>(null)
</script>

<template>
  <div class="page-panel">
    <article ref="articleEl" class="content" :lang>
      <SkillReaderHeader
        :title
        :chips
        :resettable
        :guide="{ path: guidePath('mechanics'), query: guideTabQuery(skillGroupOf(kind)) }"
        :more
        @toggle="emit('toggle', $event)"
        @clear="emit('clear')"
      >
        <template #locale>
          <SkillLocaleMenu
            mode="links"
            :current="lang"
            :link-to="(locale) => skillKindPath(locale, kind) + route.hash"
          />
        </template>
      </SkillReaderHeader>

      <p v-if="failed || !items.length" class="details-pending" :lang="i18n.currentLocale">
        {{ i18n.t(failed ? 'app.skill-load-failed' : 'app.phantimals-none') }}
      </p>

      <section v-for="group in groups" :key="group.title">
        <h2 v-if="group.title">
          {{ group.title }} <small>{{ group.items.length }}</small>
        </h2>
        <div class="balanced-columns">
          <section
            v-for="item in group.items"
            :id="item.slug"
            :key="item.slug"
            class="item"
            :class="{ linked: item.slug === linked }"
          >
            <SkillSectionHeader
              level="h3"
              :slot-tags="tagLabels(item)"
              :facts="item.facts(i18n.currentLocale)"
            >
              <template #picture>
                <SkillItemDisc
                  :size="36"
                  :image="item.image"
                  :backdrop="item.backdrop"
                  :cutout="item.cutout"
                />
              </template>
              <template #default>
                <RouterLink class="item-name" :to="{ hash: `#${item.slug}`, query: route.query }">
                  {{ itemName(item, lang, i18n.currentLocale) }}
                </RouterLink>
              </template>
            </SkillSectionHeader>
            <SkillItemText :parts="itemTextParts(item.text(lang))" nested />
            <SkillDuelLink
              v-if="item.part"
              :part="item.part"
              :name="item.name(i18n.currentLocale)"
            />
          </section>
        </div>
      </section>

      <section v-for="source in heroSources" :key="source.title">
        <h2>
          {{ source.title }} <small>{{ source.heroes.length }}</small>
        </h2>
        <div class="heroes">
          <RouterLink
            v-for="hero in source.heroes"
            :key="hero.id"
            :to="skillPath(lang, hero.name)"
            class="hero"
          >
            <CharacterIcon :character="hero" in-link hide-tooltip show-outfit alt="" />
            <span>{{ heroDisplayName(hero.name, lang) }}</span>
          </RouterLink>
        </div>
      </section>

      <SkillKeywordTooltip
        v-if="language"
        :lang
        :glossary="language.glossary"
        :container="articleEl"
      />
    </article>
  </div>
</template>

<style scoped>
/* A group's name is quieter than its items', whose rows look like a hero's
   skills. */
h2 {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
  color: var(--reading-muted);
  font-size: var(--reading-secondary-size);
}

h2 small {
  margin-left: 6px;
  color: var(--reading-muted);
  font-size: var(--reading-small-size);
  font-weight: 500;
}

.item {
  break-inside: avoid;
  padding: var(--spacing-lg) 0 var(--spacing-xs);
}

.item .item-name {
  color: var(--reading-text);
  font-weight: inherit;
}

.item .item-name:hover {
  color: var(--color-accent);
}

.item.linked {
  margin: 0 -12px;
  padding-inline: 12px;
  border-radius: var(--radius-medium);
  background: color-mix(in srgb, var(--color-accent) 12%, transparent);
}

.item :deep(.skill-section) {
  margin: 0 0 var(--spacing-md);
}

.heroes {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(84px, 1fr));
  gap: var(--spacing-lg) var(--spacing-xs);
  padding-top: var(--spacing-lg);
  border-top: 1px solid rgba(255, 255, 255, 0.09);
}

.hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  color: var(--reading-text);
  font-size: var(--reading-small-size);
  text-align: center;
}
</style>
