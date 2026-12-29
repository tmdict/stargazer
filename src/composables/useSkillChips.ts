/* The chips over a hero's or an item's skill text, which filter it by mechanic: on its
 * page, and in its popup. */

import { computed, onMounted, ref, type Ref } from 'vue'
import { useRoute } from 'vue-router'

import { useNarrowViewport } from '@/composables/useNarrowViewport'
import { useTagChips } from '@/composables/useTagChips'
import { inMenus } from '@/lib/mechanics'
import {
  chipPick,
  headingTags,
  heroChips,
  leavesPin,
  pinnedLevels,
  usablePicks,
  type Pin,
  type Tags,
  type TagVocabulary,
} from '@/lib/tags'
import type { TagPick } from '@/lib/types/skill'
import { useI18nStore } from '@/stores/i18n'
import { tagPickLabel } from '@/utils/skillLabels'

export function useSkillChips(
  tags: Tags,
  vocabulary: TagVocabulary,
  initialChips: readonly TagPick[] = [],
  // The chips that are on, where the page holds them.
  held?: Ref<readonly TagPick[]>,
) {
  const i18n = useI18nStore()
  const chips = heroChips(tags, vocabulary)
  const initial = initialChips.map((pick) => chipPick(pick, vocabulary))

  // There can be too many mechanics for one glance, so the text shows those the
  // filter menus offer, and the Mechanics guide holds the rest. On the guide itself,
  // a link to it would only leave the popup, so all of them show, after the tags
  // picked there. A phone has no room for that above the skills, so there the rest
  // unfold in place.
  const onGuide = useRoute().name === 'guide-mechanics'
  const linked = new Set(initial.map(({ tag }) => tag))
  const isFirst = ({ tag }: TagPick): boolean => (linked.size > 0 ? linked.has(tag) : inMenus(tag))
  const ordered = [
    ...chips.filter(({ tag }) => linked.has(tag)),
    ...chips.filter(({ tag }) => !linked.has(tag)),
  ]
  const others = ordered.filter((chip) => !isFirst(chip))
  // The link counts mechanics as the guide lists them, whatever chips their modifiers
  // make, and the button the chips it brings.
  const extra = onGuide ? others.length : new Set(others.map(({ tag }) => tag)).size

  const phone = useNarrowViewport()
  const unfolded = ref(false)
  // Settled once, so that turning a tablet never hides a chip that is on.
  onMounted(() => (unfolded.value = onGuide && !phone.value))
  const shows = (pick: TagPick): boolean => unfolded.value || isFirst(pick)
  const shown = computed(() => ordered.filter(shows))

  // A pick the text does not satisfy would hide all of it, so those are left off.
  const picks = held ?? ref<readonly TagPick[]>(usablePicks(tags, initial))
  const { headerChips, toggle, clear } = useTagChips(() => shown.value, picks)

  // Chips filter whole skills, not rows: an upgrade line reads only against the
  // levels before it, so a tagged row is never shown alone.
  function applyChips(pin: Pin) {
    const filter = usablePicks(tags, picks.value)
    const slotTags = headingTags(tags, vocabulary, pin)
      .filter(shows)
      .map((tag) => tagPickLabel(tag, i18n.currentLocale))
    const highlight = pinnedLevels(tags, filter, pin)
    return { slotTags, highlight, visible: leavesPin(tags, filter, pin) }
  }

  return {
    onGuide,
    picks,
    headerChips,
    toggle,
    clear,
    // How many mechanics have no chip, and the place of the first of them once they do.
    more: computed(() => (unfolded.value ? 0 : extra)),
    unfold: (): number => {
      unfolded.value = true
      return ordered.indexOf(others[0]!)
    },
    applyChips,
  }
}
