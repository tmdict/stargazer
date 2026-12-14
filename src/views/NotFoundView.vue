<script setup lang="ts">
import { computed } from 'vue'
import { useHead } from '@unhead/vue'

import { guidePath } from '@/lib/guide'
import { NOT_FOUND_PATH, SITE_ORIGIN } from '@/lib/site'
import { useI18nStore } from '@/stores/i18n'
import { tabTitle } from '@/utils/contentMeta'

import '@/styles/content.css'

const i18n = useI18nStore()

// The build renders this page at its own address, which answers as a found
// page, so it asks search engines to leave it out.
useHead(
  computed(() => ({
    title: tabTitle(i18n.t('app.not-found-title')),
    meta: [{ name: 'robots', content: 'noindex' }],
    link: [{ rel: 'canonical', href: `${SITE_ORIGIN}${NOT_FOUND_PATH}` }],
  })),
)

const pages = computed(() => [
  { to: '/teams', label: i18n.t('app.teams') },
  { to: '/skills', label: i18n.t('app.skills') },
  { to: guidePath('index'), label: i18n.t('app.guide') },
])
</script>

<template>
  <main>
    <article class="page-panel not-found dark-content" data-theme="dark">
      <div class="content">
        <img src="@/assets/rowan.gif" alt="" class="rowan" />
        <h1>{{ i18n.t('app.not-found-title') }}</h1>
        <p>{{ i18n.t('app.not-found-text') }}</p>
      </div>
      <nav class="pages">
        <RouterLink to="/" class="solid-btn">{{ i18n.t('app.not-found-home') }}</RouterLink>
        <RouterLink v-for="page in pages" :key="page.to" :to="page.to" class="solid-btn secondary">
          {{ page.label }}
        </RouterLink>
      </nav>
    </article>
  </main>
</template>

<style scoped>
.not-found {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.content {
  padding-bottom: 22px;
}

.rowan {
  width: 150px;
  height: 150px;
}

.content h1 {
  margin: 14px 0 6px;
}

.content p {
  max-width: 30em;
  margin: 0 auto;
}

.pages {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  padding: 0 var(--page-inset) 32px;
}

.pages a {
  padding: 6px 14px;
  font-size: var(--control-font-size);
}

/* A link's hover colour would recolour the label. */
.pages a:not(.secondary):hover {
  color: #fff;
}

@media (max-width: 480px) {
  .rowan {
    width: 120px;
    height: 120px;
  }
}
</style>
