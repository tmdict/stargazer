<script setup lang="ts">
/* Guide page for Honor Duel interactions: how heroes' skills behave with the
   mode's own rules, equipment and artifacts, a part for each hero, with a row
   of portraits to jump by. A part's text is written per language
   (content/hd/hero). */

import { computed, type Component } from 'vue'
import { RouterLink } from 'vue-router'

import GuidePortrait from '@/components/guide/GuidePortrait.vue'
import { DUEL_HERO_PARTS } from '@/lib/hd/interactions'
import { skillPath } from '@/lib/skillPath'
import { useGameDataStore } from '@/stores/gameData'
import { useI18nStore } from '@/stores/i18n'
import { setupDuelInteractionsContentMeta } from '@/utils/contentMeta'
import { formatToCamelCase } from '@/utils/nameFormatting'
import { curatedHeroName } from '@/utils/skillLabels'

import '@/styles/content.css'
import '@/styles/guide.css'

// In the page's own bundle, so it pre-renders with its text.
const PARTS = import.meta.glob<Component>('@/content/hd/hero/*/*.vue', {
  eager: true,
  import: 'default',
})

const i18n = useI18nStore()
const lang = computed(() => i18n.currentLocale)
setupDuelInteractionsContentMeta(lang)

// The portraits come from the hero data, in the pre-rendered page too.
useGameDataStore().initializeContentData()

const heroes = computed(() => {
  const collator = new Intl.Collator(lang.value)
  return Object.keys(DUEL_HERO_PARTS)
    .map((slug) => ({
      slug,
      name: curatedHeroName(slug, lang.value),
      part: PARTS[`/src/content/hd/hero/${slug}/${formatToCamelCase(slug)}.${lang.value}.vue`],
    }))
    .sort((a, b) => collator.compare(a.name, b.name))
})
</script>

<template>
  <main>
    <article class="page-panel guide-panel">
      <div class="content">
        <h1>{{ i18n.t('app.duel-interactions-title') }}</h1>
        <p class="reading-meta">{{ i18n.t('app.by-toto') }}</p>
        <p>{{ i18n.t('app.duel-interactions-intro') }}</p>

        <nav class="jump" :aria-label="i18n.t('app.heroes')">
          <a
            v-for="hero in heroes"
            :key="hero.slug"
            :href="`#${hero.slug}`"
            :aria-label="hero.name"
          >
            <GuidePortrait :slug="hero.slug" :lang :size="36" />
          </a>
        </nav>

        <section v-for="hero in heroes" :id="hero.slug" :key="hero.slug" class="hero">
          <h2>
            <GuidePortrait :slug="hero.slug" :lang :size="32" />
            <span>{{ hero.name }}</span>
            <RouterLink class="skills" :to="skillPath(lang, hero.slug)">
              {{ i18n.t('app.skills') }} ›
            </RouterLink>
          </h2>
          <component :is="hero.part" />
        </section>
      </div>
    </article>
  </main>
</template>

<style scoped>
.jump {
  position: sticky;
  top: 0;
  z-index: 5;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 18px -12px 4px;
  padding: 10px 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  background: var(--guide-panel-bg);
}

.jump a {
  display: flex;
  border-radius: 50%;
}

.jump a:hover {
  --disc-ring: var(--color-accent);
}

.hero {
  scroll-margin-top: 64px;
}

.hero h2 {
  display: flex;
  align-items: center;
  gap: 10px;
}

.hero h2 .skills {
  margin-left: auto;
  font-size: var(--reading-small-size);
  font-weight: 500;
}

.hero :deep(.duel-items) {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 22px;
  margin: 10px 0;
  padding: 0;
  list-style: none;
}

.hero :deep(.duel-items li) {
  margin: 0;
}

.hero :deep(.duel-items .reading-meta) {
  margin-left: 6px;
}
</style>
