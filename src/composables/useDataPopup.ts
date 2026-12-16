import { ref } from 'vue'

// Module scope: the Data popup is mounted once at the app root, and its
// openers sit elsewhere in the tree.
const isOpen = ref(false)

export function useDataPopup() {
  const open = (): void => {
    isOpen.value = true
  }
  return { isOpen, open }
}
