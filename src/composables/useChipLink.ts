/* The address of a Skills page names the one chip that is on, which makes it the link
 * to what the page shows: `?tag=haste`, in the form of a mechanic link. */

import { onUnmounted, watch, type Ref } from 'vue'
import {
  isNavigationFailure,
  NavigationFailureType,
  useRoute,
  useRouter,
  type NavigationFailure,
  type RouteLocationNormalized,
} from 'vue-router'

import { itemsWith, kindChips } from '@/composables/useKindChips'
import { loadCharacters } from '@/lib/dataLoader'
import { fromMechanicQuery, inMenus, isEnergyPick, withMechanicQuery } from '@/lib/mechanics'
import type { SkillKind } from '@/lib/skillKinds'
import {
  heroChips,
  leavesPin,
  namedChip,
  TAG_PINS,
  type TagChip,
  type TagVocabulary,
} from '@/lib/tags'
import type { TagPick } from '@/lib/types/skill'
import { skillItems, type SkillItem } from '@/utils/skillItems'
import { itemVocabulary, loadTagVocabulary } from '@/utils/tagData'

/** What the address has to know of a page. */
interface ChipPage {
  /** The page in any language: its chips stay on through a change of that alone. */
  readonly id: string
  readonly chips: readonly TagChip[]
  readonly vocabulary: TagVocabulary
  /** Whether the picks take the part an address links to off the page. */
  readonly hides: (picks: readonly TagPick[], anchor: string) => boolean
}

function kindPage(kind: SkillKind): ChipPage {
  const items = skillItems(kind)
  return {
    id: kind,
    chips: kindChips(items),
    vocabulary: itemVocabulary(items),
    hides: (picks, anchor) => {
      const isLinked = ({ slug }: SkillItem) => slug === anchor
      return items.some(isLinked) && !itemsWith(picks, items).some(isLinked)
    },
  }
}

function heroPage(slug: string): ChipPage {
  const tags = loadCharacters().find(({ name }) => name === slug)?.tags ?? {}
  const vocabulary = loadTagVocabulary()
  return {
    id: `hero:${slug}`,
    chips: heroChips(tags, vocabulary).filter(({ tag }) => inMenus(tag)),
    vocabulary,
    hides: (picks, anchor) => {
      const pin = TAG_PINS.find((pin) => pin === anchor)
      return pin !== undefined && !leavesPin(tags, picks, pin)
    },
  }
}

function pageAt({ name, params, meta }: RouteLocationNormalized): ChipPage | null {
  if (meta.skillKind) return kindPage(meta.skillKind)
  return name === 'skill' ? heroPage(String(params.name).toLowerCase()) : null
}

/** Keeps the address and the chips that are on together. `picks` belongs to whatever
 * page is open. */
export function useChipLink(picks: Ref<readonly TagPick[]>) {
  const route = useRoute()
  const router = useRouter()

  /** Turns on the chip an address names. A pick without a chip on the page is no
   * filter, as nothing would show it. An address that links to a part the chips hide
   * clears them: the part has to be on the page to land on. */
  function follow(address: RouteLocationNormalized): void {
    const page = pageAt(address)
    if (!page) return
    const pick = fromMechanicQuery(address.query, page.vocabulary)
    const chip = pick && !isEnergyPick(pick) && namedChip(pick, page.chips)
    if (chip) picks.value = [chip]
    if (page.hides(picks.value, address.hash.slice(1))) picks.value = []
  }

  // The page on its way. A write in the meantime would call it off, so the write waits
  // for its end.
  let coming: RouteLocationNormalized | null = null
  onUnmounted(
    router.beforeEach((to) => {
      coming = to
    }),
  )

  // Replaced, not pushed: a pick is not a step for Back to undo. The address has room
  // for one mechanic, so two chips are in none, and a part the chips hide leaves it,
  // since a link to that part would clear them.
  let written = ''
  const write = (): void => {
    const page = pageAt(route)
    if (!page || coming) return
    const target = router.resolve({
      query: withMechanicQuery(
        route.query,
        picks.value.length === 1 ? (picks.value[0] ?? null) : null,
      ),
      hash: page.hides(picks.value, route.hash.slice(1)) ? '' : route.hash,
    })
    if (target.fullPath === route.fullPath) return
    written = target.fullPath
    void router.replace(target)
  }
  watch([picks, () => route.fullPath], write, { flush: 'post' })

  // The address that Back or Forward goes to.
  let returning = ''
  onUnmounted(
    router.options.history.listen((to) => {
      returning = router.resolve(to).fullPath
    }),
  )

  /** Takes in the end of a navigation, in the terms of `router.afterEach`. False when
   * nothing was opened: the address is the one written here, or the page never came. */
  function arrive(
    to: RouteLocationNormalized,
    from: RouteLocationNormalized,
    failure: NavigationFailure | void,
  ): boolean {
    const isWritten = to.fullPath === written
    const isReturn = to.fullPath === returning
    if (to === coming) coming = null
    if (isWritten) written = ''
    if (isReturn) returning = ''
    if (failure && !isNavigationFailure(failure, NavigationFailureType.duplicated)) {
      write()
      return false
    }
    if (isWritten) return false
    // A link on the page names no chip and leaves those that are on. Back goes to what
    // the reader saw at that address.
    if (isReturn || pageAt(to)?.id !== pageAt(from)?.id) picks.value = []
    follow(to)
    return true
  }

  return { follow, arrive }
}
