import { ref } from 'vue'

import { shotRefKey, type ShotRef } from '@/composables/useImportShotList'

/** The cards an import review keeps among those to check after their level was
 * changed. The pill's picker stays open for a second pick, and the first settles
 * the level's doubt, so a card leaving at once would close its picker. */
export function useStayedCards() {
  const stayed = ref(new Set<string>())
  return {
    stay: (cards: readonly ShotRef[]): void => {
      for (const card of cards) stayed.value.add(shotRefKey(card))
    },
    hasStayed: (cards: readonly ShotRef[]): boolean =>
      cards.some((card) => stayed.value.has(shotRefKey(card))),
  }
}
