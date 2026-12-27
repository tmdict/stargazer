<script
  setup
  lang="ts"
  generic="T extends string, S extends Record<string, string> = Record<string, string>"
>
import { computed, useId, useSlots, useTemplateRef, watch, watchEffect } from 'vue'

import TabList, { type TabItem } from './TabList.vue'
import TabListSecondary from './TabListSecondary.vue'

// Slots are named by tab.key; the default slot is the fallback for unnamed tabs.
const {
  tabs,
  fill = false,
  eager = false,
} = defineProps<{
  tabs: TabItem[]
  // Content flex-fills the host and scrolls internally; false = flows at natural height.
  fill?: boolean
  // Keep all panels mounted (v-show) to persist state/scroll; false = active only (v-if).
  eager?: boolean
}>()

const active = defineModel<T>({ required: true })

// The open secondary tab of each tab that has them, by tab key. The host types
// the shape; its keys and values come from the same `tabs` it passes, which is
// what makes the casts to S sound.
const openSecondary = defineModel<S>('secondary', { default: () => ({}) as S })

// The open tab's secondary tabs and the one that is open: the one the model
// names, or the first when it names none or one the tab does not list. A lone
// one offers no choice, so it shows no strip (as TabList shows none for a lone tab).
const secondary = computed(() => {
  const tab = tabs.find((item) => item.key === active.value)
  const list = tab?.secondary
  if (!tab || !list?.length) return null
  const named = openSecondary.value[tab.key]
  const open = list.some((item) => item.key === named) ? named! : list[0]!.key
  return { label: tab.label, tabs: list, open, shown: list.length > 1 }
})

const selectSecondary = (key: string) => {
  openSecondary.value = { ...openSecondary.value, [active.value]: key } as S
}

// The host draws its panes from the model, so a fallback to the first is
// written back to it: the strip and the pane then show the same one.
watch(
  secondary,
  (now) => {
    if (now && openSecondary.value[active.value] !== now.open) selectSecondary(now.open)
  },
  { immediate: true },
)

// A tab that is a link has no pane to keep mounted: its page draws one when that
// page shows this strip too.
const paneTabs = computed(() => tabs.filter((tab) => !tab.to))
const linkOpen = computed(() => tabs.some((tab) => tab.to && tab.key === active.value))

// Links each pane to its TabList button (aria-controls / aria-labelledby).
const uid = useId()

// A secondary tab opens at its top: its switch sits outside the scrolling
// content, so that content can be scrolled when the tab changes. By layout the
// box that scrolls is this view's content or the pane's own root, so every box
// from that root up to the content is reset. A change of main tab keeps the
// scroll, unless the tab comes back on another secondary tab than it last showed.
const content = useTemplateRef<HTMLElement>('content')
const lastShown = new Map<string, string>()
watch(
  () => [active.value, secondary.value?.open] as const,
  ([tab, open]) => {
    if (open === undefined) return
    const before = lastShown.get(tab)
    lastShown.set(tab, open)
    if (before === undefined || before === open) return
    const pane = document.getElementById(`${uid}-panel-${tab}`)
    for (let el = pane?.firstElementChild ?? pane; el; el = el.parentElement) {
      el.scrollTop = 0
      if (el === content.value) break
    }
  },
  { flush: 'post', immediate: true },
)

// Eager renders named slots only, so a renamed/typo'd key is a permanently blank
// pane; non-eager falls back to the default slot by design (a shared pane), so
// warn only when that fallback doesn't exist either.
const slots = useSlots()
if (import.meta.env.DEV) {
  watchEffect(() => {
    for (const tab of paneTabs.value) {
      if (!slots[tab.key] && (eager || !slots.default)) {
        console.warn(`[TabView] no content slot for tab "${tab.key}"`)
      }
    }
  })
}
</script>

<template>
  <div class="tab-view" :class="{ fill, 'has-secondary': secondary?.shown }">
    <TabList v-model="active" :tabs :aria-id="uid">
      <template v-if="$slots.actions" #actions><slot name="actions" /></template>
    </TabList>
    <TabListSecondary
      v-if="secondary?.shown"
      :tabs="secondary.tabs"
      :label="secondary.label"
      :panel-id="`${uid}-panel-${active}`"
      :model-value="secondary.open"
      @update:model-value="selectSecondary"
    />
    <div ref="content" class="tab-content" :class="{ fill }">
      <template v-if="eager">
        <div
          v-for="tab in paneTabs"
          v-show="active === tab.key"
          :id="`${uid}-panel-${tab.key}`"
          :key="tab.key"
          class="tab-pane"
          role="tabpanel"
          :aria-labelledby="`${uid}-tab-${tab.key}`"
        >
          <slot :name="tab.key" :active />
        </div>
      </template>
      <div
        v-else
        :id="`${uid}-panel-${active}`"
        class="tab-pane"
        :role="linkOpen ? undefined : 'tabpanel'"
        :aria-labelledby="linkOpen ? undefined : `${uid}-tab-${active}`"
      >
        <slot v-if="$slots[active]" :name="active" :active />
        <slot v-else :active />
      </div>
    </div>
  </div>
</template>

<style scoped>
.tab-view {
  display: flex;
  flex-direction: column;
}

.tab-view.fill {
  flex: 1;
  min-height: 0;
  height: 100%;
}

.tab-content {
  padding: var(--spacing-2xl) var(--content-padding-x);
}

.tab-view.fill .tab-content {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overscroll-behavior: contain;
}

.tab-view.fill .tab-pane {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

@media (min-width: 769px) {
  .tab-view.has-secondary > .tab-content {
    padding-top: var(--spacing-xl);
  }
}

@media (max-width: 768px) {
  .tab-content {
    padding: var(--spacing-lg) 0;
  }

  .tab-view.fill .tab-content {
    overflow-y: auto;
  }
}

@media (max-width: 480px) {
  .tab-content {
    padding: var(--spacing-sm) 0;
  }
}
</style>
