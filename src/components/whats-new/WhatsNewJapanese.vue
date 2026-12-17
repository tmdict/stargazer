<script setup lang="ts">
/* The Japanese announcement as the other languages' editions show it: a
   paragraph in Japanese and a button that switches the site to Japanese, for a
   Japanese reader whose site is in another language. */

import { useRouter } from 'vue-router'

import { useLocaleSwitch } from '@/composables/useLocaleSwitch'

const router = useRouter()
const { target, select } = useLocaleSwitch()

// Where the address names the language, the switch is a change of page, which
// closes the popup: the link opens it again on the Japanese page.
const switchToJapanese = (event: MouseEvent): void => {
  // The button goes with the edition it sits in, so focus moves to the popup
  // first and does not fall to the page behind it.
  const button = event.currentTarget as HTMLElement
  button.closest<HTMLElement>('[role="dialog"]')?.focus({ preventScroll: true })
  select('ja')
  const path = target('ja')
  if (path) void router.push({ path, query: { popup: 'whatsNew' } })
}
</script>

<template>
  <p lang="ja">
    Stargazerが日本語に対応しました。下のボタン、または画面上部の言語メニューから切り替えられます。
  </p>
  <p lang="ja">
    <button type="button" class="solid-btn switch" @click="switchToJapanese">
      日本語に切り替える
    </button>
  </p>
</template>

<style scoped>
.switch {
  min-height: var(--control-height);
  padding: 0 var(--spacing-lg);
  font-size: var(--control-font-size);
}
</style>
