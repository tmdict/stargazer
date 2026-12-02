<script lang="ts">
// Building starts this far outside the viewport, and outside any scrolling box
// between the element and the viewport (`scrollMargin`; a browser without it
// builds as the element enters that box): normal scrolling meets content that
// already exists, and only a hard flick can outrun it.
const BUILD_MARGIN = '600px 0px'

// One observer serves every instance: a long list holds hundreds of them.
type NearListener = (entry: IntersectionObserverEntry) => void
const listeners = new WeakMap<Element, NearListener>()
let observer: IntersectionObserver | undefined

function watchNear(el: Element, listener: NearListener): () => void {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) listeners.get(entry.target)?.(entry)
    },
    { rootMargin: BUILD_MARGIN, scrollMargin: BUILD_MARGIN },
  )
  listeners.set(el, listener)
  observer.observe(el)
  return () => {
    listeners.delete(el)
    observer?.unobserve(el)
  }
}
</script>

<script setup lang="ts">
/* Builds its slot only while the wrapper is near the viewport, so a long list
   of heavy content (a saved team's card and thumbnail, about 650 nodes) holds
   a screenful of it at a time: a phone runs out of memory on a few hundred
   built at once. Content that leaves is unmounted, so it must keep its state
   outside the slot. */

import { onBeforeUnmount, onMounted, ref } from 'vue'

defineProps<{
  // Placeholder height until the content first mounts, so scroll geometry
  // holds. An offscreen estimate is enough; the real content replaces it before
  // it scrolls into view.
  estimatedHeight: number
}>()

const el = ref<HTMLElement>()
const shown = ref(false)
// The content's height when it last left, held while it is unmounted.
const builtHeight = ref<number>()
let stopWatching: (() => void) | undefined

onMounted(() => {
  if (typeof IntersectionObserver === 'undefined') {
    shown.value = true
    return
  }
  stopWatching = watchNear(el.value!, (entry) => {
    // A hidden wrapper (a closed tab or menu) reports no height.
    if (shown.value && !entry.isIntersecting && entry.boundingClientRect.height > 0) {
      builtHeight.value = entry.boundingClientRect.height
    }
    shown.value = entry.isIntersecting
  })
})
onBeforeUnmount(() => stopWatching?.())
</script>

<template>
  <div ref="el" :style="shown ? undefined : { minHeight: `${builtHeight ?? estimatedHeight}px` }">
    <slot v-if="shown" />
  </div>
</template>
