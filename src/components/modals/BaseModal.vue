<script setup lang="ts">
import { computed, ref, toRef, watch } from 'vue'

import IconClose from '@/components/ui/IconClose.vue'
import IconLink from '@/components/ui/IconLink.vue'
import { closeDropdowns } from '@/composables/useDropdown'
import { useFocusTrap } from '@/composables/useFocusTrap'
import { useOverlay } from '@/composables/useOverlay'
import { useScrollLock } from '@/composables/useScrollLock'
import { skillPath } from '@/lib/skillPath'
import type { SkillLocale } from '@/lib/types/i18n'
import { useI18nStore } from '@/stores/i18n'
import { opensElsewhere } from '@/utils/linkClicks'

import '@/styles/modal.css'
import '@/styles/content.css'

interface Props {
  show: boolean
  // Announced as the dialog's name.
  label: string
  // Hero slug for the permalink button; omit to hide the button (e.g. the
  // about modal, which has no standalone page).
  linkParam?: string
  // The language of the content, for a popup with its own language menu; the
  // permalink follows it.
  localeOverride?: SkillLocale
  // Anchor to viewport top instead of centering. Use when content height can
  // change at runtime so the top edge stays put.
  topAnchor?: boolean
  // Closes when a link inside is followed. App closes popups on a route change,
  // but a link to the page already open changes no route. Modifier clicks open
  // a new tab, so the popup stays.
  closeOnLink?: boolean
  // Sized for a short form instead of a page of reading.
  narrow?: boolean
}

const {
  show,
  linkParam,
  localeOverride,
  topAnchor = false,
  closeOnLink = false,
  narrow = false,
} = defineProps<Props>()

const emit = defineEmits<{
  close: []
}>()

const modalRef = ref<HTMLElement>()
const i18n = useI18nStore()

// Permalink to the hero's skill page (modal-local locale override wins over global).
const linkHref = computed(
  () => linkParam && skillPath(localeOverride ?? i18n.currentLocale, linkParam),
)

const isOpen = toRef(() => show)
useOverlay({ elementRef: modalRef, onClose: () => emit('close'), isOpen, modal: true })
const { trapTab } = useFocusTrap(modalRef, isOpen)
// Lock the page behind so it can't scroll while the modal is open.
useScrollLock(isOpen)
const closeUnlessElsewhere = (event: MouseEvent): void => {
  if (!opensElsewhere(event)) emit('close')
}
const onContentClick = (event: MouseEvent): void => {
  if (!closeOnLink) return
  if (event.target instanceof Element && event.target.closest('a')) closeUnlessElsewhere(event)
}

// A long press or right-click opens a modal with no click to close a dropdown
// left open on the page, which would then sit above the modal.
watch(isOpen, (open) => open && closeDropdowns(), { immediate: true })
</script>

<template>
  <Teleport to="body">
    <Transition name="modal" appear>
      <!-- A press beside the window can leave it open, having closed something on
           top of it, and must not take the focus out of it. -->
      <div
        v-if="show"
        class="overlay is-modal"
        :class="{ 'is-top-anchored': topAnchor }"
        @mousedown.self.prevent
      >
        <div
          ref="modalRef"
          class="container"
          :class="{ narrow }"
          role="dialog"
          aria-modal="true"
          :aria-label="label"
          tabindex="-1"
          @keydown="trapTab"
          @click="onContentClick"
        >
          <div class="buttons">
            <slot name="header-buttons" />
            <RouterLink
              v-if="linkHref"
              :to="linkHref"
              class="button"
              :aria-label="i18n.t('app.link')"
              :title="i18n.t('app.link')"
              @click="closeUnlessElsewhere"
            >
              <IconLink :size="16" />
            </RouterLink>
            <button class="button" :aria-label="i18n.t('app.close')" @click="emit('close')">
              <IconClose />
            </button>
          </div>

          <div class="content" :lang="localeOverride">
            <slot />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
/* Transitions */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}

.modal-enter-active :deep(.container),
.modal-leave-active :deep(.container) {
  transition: transform 0.2s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from :deep(.container),
.modal-leave-to :deep(.container) {
  transform: translateY(3px);
}
</style>
