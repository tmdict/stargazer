<script setup lang="ts">
/* Full-screen view of one image over whatever opened it: fitted to the
   viewport, a press of the image toggles 1:1 (scrollable), and Escape, the
   close button, or a click on the backdrop dismisses. Layered above the modal
   overlay, since the match import opens it from inside a modal. */

import { ref } from 'vue'

import IconClose from '@/components/ui/IconClose.vue'
import { useFocusTrap } from '@/composables/useFocusTrap'
import { useOverlay } from '@/composables/useOverlay'
import { useScrollLock } from '@/composables/useScrollLock'
import { useI18nStore } from '@/stores/i18n'

defineProps<{
  src: string
  alt: string
}>()

const emit = defineEmits<{
  close: []
}>()

const i18n = useI18nStore()
const root = ref<HTMLElement>()
const natural = ref(false)

useScrollLock(ref(true))

const { trapTab } = useFocusTrap(root, ref(true))
useOverlay({ elementRef: root, onClose: () => emit('close'), modal: true })
</script>

<template>
  <Teleport to="body">
    <div
      ref="root"
      class="lightbox"
      role="dialog"
      aria-modal="true"
      :aria-label="alt"
      tabindex="-1"
      @click.self="emit('close')"
      @keydown="trapTab"
    >
      <button
        type="button"
        class="lightbox-zoom"
        :class="{ natural }"
        :aria-pressed="natural"
        :aria-label="i18n.t('app.import-view-full')"
        @click="natural = !natural"
      >
        <img class="lightbox-image" :src :alt />
      </button>
      <button
        type="button"
        class="lightbox-close"
        :aria-label="i18n.t('app.close')"
        :title="i18n.t('app.close')"
        @click="emit('close')"
      >
        <IconClose :size="18" />
      </button>
    </div>
  </Teleport>
</template>

<style scoped>
.lightbox {
  position: fixed;
  inset: 0;
  z-index: var(--z-dropdown);
  display: flex;
  overflow: auto;
  padding: 24px;
  background: rgba(0, 0, 0, 0.85);
  backdrop-filter: blur(6px);
  cursor: zoom-out;
  outline: none;
  animation: lightbox-in 0.15s ease;
}

.lightbox-zoom {
  flex-shrink: 0;
  max-width: 100%;
  margin: auto;
  padding: 0;
  border: none;
  border-radius: var(--radius-medium);
  background: none;
  cursor: zoom-in;
}

.lightbox-image {
  display: block;
  max-width: 100%;
  max-height: calc(100vh - 48px);
  object-fit: contain;
  border-radius: inherit;
  box-shadow: var(--shadow-float);
}

.lightbox-zoom.natural {
  max-width: none;
  cursor: zoom-out;
}

.natural .lightbox-image {
  max-width: none;
  max-height: none;
}

.lightbox-close {
  position: fixed;
  top: 12px;
  right: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  padding: 0;
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 50%;
  background: rgba(20, 20, 20, 0.7);
  color: rgba(255, 255, 255, 0.85);
  cursor: pointer;
  transition: background var(--transition-fast);
}

.lightbox-close:hover {
  background: rgba(255, 255, 255, 0.15);
  color: #fff;
}

@keyframes lightbox-in {
  from {
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .lightbox {
    animation: none;
  }
}
</style>
