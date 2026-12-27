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
import CharacterIcon from '@/components/CharacterIcon.vue'
import SkillLocaleMenu from '@/components/ui/SkillLocaleMenu.vue'
import { isDuelKind, skillKindPath, type SkillKind } from '@/lib/skillKinds'
import { skillPath } from '@/lib/skillPath'
import type { SkillLocale } from '@/lib/types/i18n'
import { useI18nStore } from '@/stores/i18n'
import { setupSkillKindContentMeta } from '@/utils/contentMeta'
import { itemTextParts } from '@/utils/itemText'
import { itemName, type SkillItem } from '@/utils/skillItems'
import { duelHeroSources, groupItems, skillPageTitle } from '@/utils/skillKindWords'
import { heroDisplayName } from '@/utils/skillLabels'
import { getSkillLanguage } from '@/utils/skillLocale'

import '@/styles/content.css'

const props = defineProps<{
  kind: SkillKind
  lang: SkillLocale
  // The items the panel's filter leaves.
  items: readonly SkillItem[]
  // The item the address links to.
  linked: string
}>()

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

const articleEl = ref<HTMLElement | null>(null)
</script>

<template>
  <div class="page-panel">
    <article ref="articleEl" class="content" :lang>
      <div class="title-row">
        <h1 class="reading-title">{{ title }}</h1>
        <SkillLocaleMenu
          class="locale-menu"
          mode="links"
          :current="lang"
          :link-to="(locale) => skillKindPath(locale, kind) + route.hash"
        />
      </div>

      <p v-if="failed || !items.length" class="details-pending" :lang="i18n.currentLocale">
        {{ i18n.t(failed ? 'app.skill-load-failed' : 'app.phantimals-none') }}
      </p>

      <section v-for="group in groups" :key="group.title">
        <h2 v-if="group.title">
          {{ group.title }} <small>{{ group.items.length }}</small>
        </h2>
        <div class="items" :class="{ short: kind === 'hd-equipment' }">
          <section
            v-for="item in group.items"
            :id="item.slug"
            :key="item.slug"
            class="item"
            :class="{ linked: item.slug === linked }"
          >
            <SkillItemDisc
              :image="item.image"
              :backdrop="item.backdrop"
              :cutout="item.cutout"
              class="picture"
            />
            <div>
              <h3>
                <RouterLink :to="{ hash: `#${item.slug}`, query: route.query }">
                  {{ itemName(item, lang, i18n.currentLocale) }}
                </RouterLink>
              </h3>
              <p v-if="item.facts(i18n.currentLocale).length" class="facts reading-meta">
                <span v-for="fact in item.facts(i18n.currentLocale)" :key="fact">{{ fact }}</span>
              </p>
              <SkillItemText :parts="itemTextParts(item.text(lang))" nested />
              <SkillDuelLink
                v-if="item.part"
                :part="item.part"
                :name="item.name(i18n.currentLocale)"
              />
            </div>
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
.title-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--spacing-md);
}

.locale-menu {
  flex: none;
}

/* The first items' own lines run under the heading, one per column. */
h2 {
  margin-bottom: var(--spacing-md);
  padding-bottom: 0;
  border-bottom: none;
}

h2 small {
  margin-left: 6px;
  color: var(--reading-muted);
  font-size: var(--reading-small-size);
  font-weight: 500;
}

.items {
  columns: 560px 2;
  column-gap: var(--reading-column-gap);
}

.items.short {
  columns: 320px 3;
}

.item {
  --size: 52px;
  display: grid;
  grid-template-columns: var(--size) minmax(0, 1fr);
  gap: 14px;
  break-inside: avoid;
  padding: 14px 0;
  border-top: 1px solid rgba(255, 255, 255, 0.09);
  scroll-margin-top: var(--spacing-lg);
}

.item.linked {
  margin: 0 -12px;
  padding: 14px 12px;
  border-radius: var(--radius-medium);
  background: color-mix(in srgb, var(--color-accent) 12%, transparent);
}

.item h3 {
  margin: 0;
}

.item h3 a {
  font-weight: inherit;
}

.item .facts {
  display: flex;
  flex-wrap: wrap;
  gap: 0 14px;
  margin: 2px 0 0;
}

.item :deep(.skill-section) {
  margin: 8px 0 0;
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

@media (max-width: 768px) {
  .item {
    --size: 44px;
    gap: 12px;
  }
}
</style>
