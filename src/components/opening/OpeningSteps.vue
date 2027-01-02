<script setup lang="ts">
/* The step on show in words, under the board, with the buttons that go through
   the steps. On a phone the buttons are in the page's bar, and the words stay
   above it. Copy and Download put the words under the picture. */

import { computed } from 'vue'

import ControlButton from '@/components/ui/ControlButton.vue'
import IconChevronRight from '@/components/ui/IconChevronRight.vue'
import PageControlsItem from '@/components/ui/PageControlsItem.vue'
import TextParts from '@/components/ui/TextParts.vue'
import { useOpeningWords } from '@/composables/useOpeningWords'
import { useOpeningStore } from '@/stores/opening'

const store = useOpeningStore()
const { steps, text, whenOf } = useOpeningWords()

const words = computed(() => (store.step ? steps.value[store.at - 1] : undefined))
const last = computed(() => steps.value.length)
</script>

<template>
  <div class="opening-steps">
    <PageControlsItem v-slot="{ placed }" place="bar" :order="-1">
      <ControlButton
        icon-only
        variant="secondary"
        class="step-back"
        :class="{ round: !placed }"
        :label="text('previous')"
        :disabled="store.at === 0"
        @click="store.goTo(store.at - 1)"
      >
        <template #icon>
          <IconChevronRight :size="18" class="flipped" aria-hidden="true" />
        </template>
      </ControlButton>
      <ControlButton
        icon-only
        solid
        with-icon
        class="step-next"
        :class="{ round: !placed }"
        :label="text('next')"
        :disabled="store.at >= last"
        @click="store.goTo(store.at + 1)"
      >
        <template #icon><IconChevronRight :size="18" aria-hidden="true" /></template>
      </ControlButton>
    </PageControlsItem>
    <p class="opening-line" aria-live="polite">
      <template v-if="store.step && words">
        <span class="small">{{ store.at }} / {{ last }} · {{ whenOf(store.step) }}</span>
        <span class="says"><TextParts :parts="words.says" /></span>
        <span class="small"><TextParts :parts="words.under" /></span>
      </template>
      <template v-else>
        <span class="small">{{ text('start') }}</span>
        <span class="says">{{ text('as-placed') }}</span>
      </template>
    </p>
  </div>
</template>

<style scoped>
.opening-steps {
  display: grid;
  grid-template-columns: 40px 1fr 40px;
  gap: var(--spacing-sm);
  align-items: center;
  width: min(100%, 580px);
  margin: var(--spacing-lg) auto 0;
}

.step-back {
  grid-area: 1 / 1;
}

.step-next {
  grid-area: 1 / 3;
}

.round {
  width: 40px;
  height: 40px;
  padding: 0;
}

.control-btn {
  display: grid;
  place-items: center;
}

.control-btn:disabled {
  opacity: 0.45;
  cursor: default;
}

.flipped {
  transform: scaleX(-1);
}

/* Room for the longest step, so the controls below stay put. */
.opening-line {
  grid-area: 1 / 2;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 5.6em;
  margin: 0;
  color: var(--color-text-primary);
  line-height: 1.35;
  text-align: center;
  text-wrap: balance;
}

.says {
  font-size: 1.02rem;
}

.small {
  color: var(--color-text-secondary);
  font-size: 0.8rem;
}

@media (max-width: 768px) {
  .opening-steps {
    display: contents;
  }

  /* The closed sheet and the bar cover the bottom of the screen. */
  .opening-line {
    position: sticky;
    z-index: calc(var(--z-board-controls) + 1);
    bottom: calc(var(--sheet-peek) + var(--page-bar-height));
    min-height: 4.7em;
    margin-top: var(--spacing-xs);
    padding: 2px 0;
    background: var(--color-bg-primary);
    line-height: 1.3;
  }
}
</style>
