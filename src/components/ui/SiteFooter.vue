<script setup lang="ts">
import { helpPath } from '@/lib/help'
import { PRIVACY_PATH } from '@/lib/site'
import { useI18nStore } from '@/stores/i18n'

const emit = defineEmits<{ about: []; data: [] }>()

const i18n = useI18nStore()
</script>

<template>
  <footer class="site-footer">
    <span>© Stargazer</span>
    <button type="button" @click="emit('about')">{{ i18n.t('app.about') }}</button>
    <RouterLink :to="helpPath(i18n.currentLocale)">{{ i18n.t('app.help') }}</RouterLink>
    <button type="button" @click="emit('data')">{{ i18n.t('app.data') }}</button>
    <RouterLink :to="PRIVACY_PATH">{{ i18n.t('app.privacy') }}</RouterLink>
  </footer>
</template>

<style scoped>
.site-footer {
  flex-shrink: 0;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 4px 14px;
  padding: 0 var(--page-inset) calc(12px + var(--footer-sheet-clearance, 0px));
  font-size: 0.72rem;
  line-height: 1.5;
  color: var(--reading-muted);
}

.site-footer a,
.site-footer button {
  padding: 0;
  font: inherit;
  color: inherit;
  text-decoration: none;
  background: none;
  border: none;
  cursor: pointer;
}

.site-footer a:hover,
.site-footer button:hover {
  color: var(--color-header-gold);
}

@media (max-width: 768px) {
  .site-footer {
    padding-top: 10px;
  }
}
</style>
