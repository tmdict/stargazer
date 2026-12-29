<script setup lang="ts">
/* Guide page for the glossary: every stat and skill keyword with what it
   means, grouped by kind, with a search box and a link to each term. */

import { computed, nextTick, onMounted, ref, watch, type Component } from 'vue'
import { useRoute } from 'vue-router'

import GuideHead from '@/components/guide/GuideHead.vue'
import GuideSearch from '@/components/guide/GuideSearch.vue'
import { GLOSSARY_GROUP_LABEL } from '@/lib/glossary'
import type { SkillGlossary } from '@/lib/types/skill'
import { useGameDataStore } from '@/stores/gameData'
import { useI18nStore } from '@/stores/i18n'
import { setupGuideContentMeta } from '@/utils/contentMeta'
import { glossaryColumns, glossaryGroups } from '@/utils/glossary'
import { formatToCamelCase } from '@/utils/nameFormatting'
import { foldText } from '@/utils/searchHighlight'
import { appLabel } from '@/utils/skillLabels'

import '@/styles/content.css'
import '@/styles/guide.css'

// In the page's own bundle, so it pre-renders with its text. The same files
// ride the skill text's language chunks; the bundler keeps one copy of each.
// A glob rather than imports, so that a copy without the data pack still opens.
const PACKS = import.meta.glob<SkillGlossary>('@/pack/text/skill/{en,ja,ko,zh}/_glossary.json', {
  eager: true,
  import: 'default',
})

// A term's longer explanation, written per language (content/glossary) and
// shown closed under its description.
const MORE = import.meta.glob<Component>('@/content/glossary/*.vue', {
  eager: true,
  import: 'default',
})

// A longer explanation names heroes with their portraits, which come from the
// hero data, in the pre-rendered page too.
useGameDataStore().initializeContentData()

const i18n = useI18nStore()
const lang = computed(() => i18n.currentLocale)
setupGuideContentMeta(lang, 'glossary')

const label = (key: string): string => appLabel(key, lang.value)

const more = (key: string): Component | undefined =>
  MORE[`/src/content/glossary/${formatToCamelCase(key)}.${lang.value}.vue`]

const groups = computed(() => {
  const pack = PACKS[`/src/pack/text/skill/${lang.value}/_glossary.json`]
  return glossaryGroups(pack ?? { stats: [], keywords: [] }, lang.value)
})

const query = ref('')

const found = computed(() => {
  const wanted = foldText(query.value.trim())
  const holds = (text?: string | null): boolean => !!text && foldText(text).includes(wanted)
  return groups.value
    .map(({ group, terms }) => ({
      group,
      terms: terms.filter(
        (term) => !wanted || holds(term.name) || holds(term.description) || holds(term.note),
      ),
    }))
    .filter(({ terms }) => terms.length > 0)
})

const shown = computed(() =>
  found.value.map(({ group, terms }) => ({
    group,
    count: terms.length,
    columns: glossaryColumns(terms),
  })),
)

// The term the address links to. `:target` holds only for a row that was on
// the page when the browser went to the fragment, so a row built later (the
// first client render, a search cleared) is marked from the route. The hash
// is read after mount, as the baked page has none.
const route = useRoute()
const mounted = ref(false)
onMounted(() => (mounted.value = true))
const linked = computed(() => (mounted.value ? route.hash.slice(1) : ''))

// A link to a term the search box has filtered out, followed from this page
// (the site search), clears the box: the term has to be on the page to land
// on.
watch(linked, (key) => {
  const holds = (list: typeof found.value) =>
    list.some(({ terms }) => terms.some((term) => term.key === key))
  if (!query.value || !holds(groups.value) || holds(found.value)) return
  query.value = ''
  void nextTick(() => document.getElementById(key)?.scrollIntoView())
})
</script>

<template>
  <main class="tool-page">
    <GuideHead :title="label('glossary')" />
    <article class="page-panel guide-panel">
      <div class="content">
        <div class="guide-bar tools">
          <GuideSearch v-model="query" class="find" label="app.find-a-term" />
          <nav class="jump" :aria-label="label('glossary')">
            <a v-for="{ group } in shown" :key="group" :href="`#${group}`">
              {{ label(GLOSSARY_GROUP_LABEL[group]) }}
            </a>
          </nav>
        </div>

        <p v-if="shown.length === 0" class="none">{{ label('glossary-none') }}</p>

        <section v-for="{ group, count, columns } in shown" :id="group" :key="group" class="group">
          <h2>
            {{ label(GLOSSARY_GROUP_LABEL[group]) }}
            <small>{{ count }}</small>
          </h2>
          <div class="reading-columns">
            <div v-for="(half, h) in columns" :key="h" class="reading-columns-half">
              <dl v-for="(part, p) in half" :key="p" class="reading-columns-part">
                <div
                  v-for="term in part"
                  :id="term.key"
                  :key="term.key"
                  class="term"
                  :class="{ linked: term.key === linked }"
                >
                  <dt>
                    <a :href="`#${term.key}`">{{ term.name }}</a>
                  </dt>
                  <dd>
                    <p v-if="term.description" class="reading-secondary">{{ term.description }}</p>
                    <p v-if="term.note" class="reading-meta">{{ term.note }}</p>
                    <component :is="more(term.key)" v-if="more(term.key)" />
                    <img
                      v-if="term.picture"
                      :src="term.picture"
                      :alt="term.description ? '' : term.name"
                      width="464"
                      height="348"
                      loading="lazy"
                    />
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </section>
      </div>
    </article>
  </main>
</template>

<style scoped>
.tools {
  display: flex;
  align-items: center;
  gap: 10px 16px;
}
.find {
  flex: 1 1 220px;
  max-width: 320px;
}
.jump {
  display: flex;
  flex: none;
  gap: 6px;
}
.jump a {
  flex: none;
  padding: 5px 11px;
  border: 1px solid var(--chip-dark-border-color);
  border-radius: 999px;
  font-size: var(--reading-small-size);
  color: var(--reading-text);
}
.jump a:hover {
  border-color: var(--color-accent);
  text-decoration: none;
}

.group,
.term {
  scroll-margin-top: 76px;
}
.content h2 small {
  margin-left: 6px;
  font-size: var(--reading-small-size);
  font-weight: 500;
  color: var(--reading-muted);
}

dl {
  margin: 0;
}
.term {
  display: grid;
  grid-template-columns: 200px minmax(0, 1fr);
  gap: 4px 24px;
  padding: 12px 0;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}
.reading-columns-half:first-child > .reading-columns-part:first-child > .term:first-child {
  border-top: none;
}
.term:target,
.term.linked {
  margin: 0 -12px;
  padding: 12px;
  border-radius: var(--radius-medium);
  background: color-mix(in srgb, var(--color-accent) 12%, transparent);
}
dt {
  font-size: var(--reading-body-size);
  font-weight: 700;
  line-height: var(--reading-leading);
}
dt a {
  color: var(--color-accent);
}
dd {
  margin: 0;
}
.content dd p {
  margin: 0;
  white-space: pre-line;
}
dd img {
  display: block;
  width: 232px;
  max-width: 100%;
  height: auto;
  border-radius: var(--radius-small);
}
dd p + img {
  margin-top: 10px;
}
.content dd p + .reading-meta {
  margin-top: 6px;
}
.content .none {
  margin: 24px 0 0;
  color: var(--reading-muted);
  opacity: 1;
}

@media (min-width: 1220px) {
  .reading-columns::before,
  .reading-columns::after {
    top: 12px;
    bottom: 12px;
  }
  .term {
    grid-template-columns: minmax(0, 1fr);
    border-top: none;
  }
}

@container (max-width: 820px) {
  .tools {
    flex-wrap: wrap;
  }
  .jump {
    flex-basis: 100%;
    overflow-x: auto;
    scrollbar-width: none;
  }
  .group,
  .term {
    scroll-margin-top: 116px;
  }
}

@container (max-width: 640px) {
  .term {
    grid-template-columns: minmax(0, 1fr);
  }
  .find {
    flex-basis: 100%;
    max-width: none;
  }
}
</style>
