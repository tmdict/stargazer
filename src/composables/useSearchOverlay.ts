import { onMounted, ref } from 'vue'

// Shared state for the skill search overlay. Module scope: the triggers (in the
// header, above the lists and in the hero grid of Who Would Win?) and the overlay
// (mounted at App root) sit far apart in the component tree, and the query surviving
// close/reopen within a session is a feature (reopening restores the last search,
// pre-selected).
//
// Two flavors share the one overlay: `open()` is the navigate flavor (rows
// route to skill pages); `openSelect(handler)` is the select flavor (rows
// hand the chosen slug to the opener).
// Each open() call resets the flavor, so a stale handler never outlives its
// context.
const isOpen = ref(false)
const query = ref('')
const selectHandler = ref<((slug: string) => void) | null>(null)
// The flavor last opened. It outlasts the handler, as a closing overlay still
// shows its list.
const selectMode = ref(false)

/** Platform-aware shortcut chip label for the triggers. SSG bakes the
 * majority label; Macs swap after mount (after the first render, and the
 * chips carry a min-width so the swap doesn't shift layout). */
export function useShortcutLabel() {
  const shortcut = ref('Ctrl K')
  onMounted(() => {
    if (/Mac|iPhone|iPad/.test(navigator.platform)) shortcut.value = '⌘ K'
  })
  return shortcut
}

export function useSearchOverlay() {
  const open = () => {
    selectHandler.value = null
    selectMode.value = false
    isOpen.value = true
  }
  const openSelect = (handler: (slug: string) => void) => {
    selectHandler.value = handler
    selectMode.value = true
    isOpen.value = true
  }
  const close = () => {
    isOpen.value = false
    // Callers read the handler before close(); clearing here keeps a closed
    // overlay from retaining the opener's closure (and its captured stores).
    selectHandler.value = null
  }
  return { isOpen, query, selectMode, selectHandler, open, openSelect, close }
}
