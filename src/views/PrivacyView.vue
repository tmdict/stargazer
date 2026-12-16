<script setup lang="ts">
import { computed, type Component } from 'vue'

import PrivacyEn from '@/content/privacy/Privacy.en.vue'
import PrivacyJa from '@/content/privacy/Privacy.ja.vue'
import PrivacyKo from '@/content/privacy/Privacy.ko.vue'
import PrivacyZh from '@/content/privacy/Privacy.zh.vue'
import type { AppLocale } from '@/lib/types/i18n'
import { useI18nStore } from '@/stores/i18n'
import { setupPrivacyContentMeta } from '@/utils/contentMeta'

import '@/styles/content.css'

const CONTENT: Record<AppLocale, Component> = {
  en: PrivacyEn,
  zh: PrivacyZh,
  ko: PrivacyKo,
  ja: PrivacyJa,
}

const i18n = useI18nStore()
const lang = computed(() => i18n.currentLocale)
setupPrivacyContentMeta(lang)

const content = computed(() => CONTENT[lang.value])
</script>

<template>
  <main>
    <article class="page-panel privacy">
      <div class="content">
        <component :is="content" />
      </div>
    </article>
  </main>
</template>

<style scoped>
.privacy {
  width: 100%;
  max-width: 820px;
  margin-inline: auto;
}
</style>
