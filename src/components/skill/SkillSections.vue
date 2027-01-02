<script setup lang="ts">
import { computed, inject, nextTick, onMounted, provide, ref, watch } from 'vue'

import SkillCharmSection from './SkillCharmSection.vue'
import SkillDuelLink from './SkillDuelLink.vue'
import SkillKeywordTooltip from './SkillKeywordTooltip.vue'
import SkillReaderHeader from './SkillReaderHeader.vue'
import SkillSection from './SkillSection.vue'
import SkillLocaleMenu from '@/components/ui/SkillLocaleMenu.vue'
import { useSkillChips } from '@/composables/useSkillChips'
import { getCharmForHero, loadCharacters } from '@/lib/dataLoader'
import { guidePath } from '@/lib/guide'
import { hasDuelPart } from '@/lib/hd/interactions'
import { ownEnergy } from '@/lib/mechanics'
import { skillPath } from '@/lib/skillPath'
import type { AppLocale, SkillLocale } from '@/lib/types/i18n'
import type { LinkedSkill } from '@/lib/types/inspect'
import { SLOT_ORDER, type TagPick, type TagPin } from '@/lib/types/skill'
import { useI18nStore } from '@/stores/i18n'
import { isChunkLoadError, reloadOntoCurrentBuild } from '@/utils/chunkRecovery'
import { ContentInModalKey, setupSkillContentMeta } from '@/utils/contentMeta'
import {
  appLabel,
  curatedHeroName,
  gameLabel,
  headingFor,
  heroDisplayName,
} from '@/utils/skillLabels'
import { getSkillLanguage, getSkillNumbers } from '@/utils/skillLocale'
import { getSkillNotes, loadSkillNotes } from '@/utils/skillNotes'
import { loadTagVocabulary } from '@/utils/tagData'
import { SkillLangKey } from './snippetKeys'

const props = defineProps<{
  slug: string
  // Skill-text language for the body text and hero name; chip labels render
  // in the chrome locale (the store).
  lang: SkillLocale
  // Chips to open on: the Mechanics guide's picks.
  initialChips?: readonly TagPick[]
  // The skill a popup opens on.
  linked?: LinkedSkill
  // The skill page on a wide window sets the skills in columns.
  columns?: boolean
}>()

// The chips that are on: a page names them in its address, and a popup keeps its own.
const held = defineModel<readonly TagPick[]>('picks', { default: () => [] })

setupSkillContentMeta(props.slug, props.lang)

const i18n = useI18nStore()
const appLang = computed<AppLocale>(() => i18n.currentLocale)
const inModal = inject(ContentInModalKey, false)

// The locale is warm before mount (route guard on pages, ready gate in the
// modal). When its chunk could not be fetched, English stands in if it is
// warm; otherwise there is no text to show. Text, labels, glossary and charm
// text all come from this one language.
const language = computed(() => getSkillLanguage(props.lang) ?? getSkillLanguage('en'))
const locale = computed(() => language.value?.heroes[props.slug] ?? null)
const hero = loadCharacters().find((c) => c.name === props.slug)
const tags = hero?.tags ?? {}
const vocabulary = loadTagVocabulary()
const numbers = getSkillNumbers(props.slug)

const heroName = computed(() => heroDisplayName(props.slug, props.lang))

const { onGuide, picks, headerChips, toggle, clear, more, unfold, applyChips } = useSkillChips(
  tags,
  vocabulary,
  props.initialChips,
  inModal ? undefined : held,
)
const guide = onGuide ? undefined : { path: guidePath('mechanics'), hash: `#${props.slug}` }

// Delegation root for the glossary-keyword tooltips: the [data-kw] spans sit
// in SkillSection's v-html output, so the host listens on the article.
const rootEl = ref<HTMLElement | null>(null)

// The page under the popup can hold the same skills, with the same ids.
const linkedEl = (): Element | null | undefined =>
  props.linked && rootEl.value?.querySelector(`#${props.linked.slot}`)
let linkedAt = 0
onMounted(() => {
  const el = linkedEl()
  if (!el) return
  el.scrollIntoView()
  linkedAt = el.getBoundingClientRect().top
})

const sections = computed(() => {
  const terms = language.value?.terms
  if (!locale.value || !terms) return []
  return SLOT_ORDER.map((slotKey) => {
    const slot = locale.value![slotKey]
    if (!slot) return null
    const { slotTags, highlight, visible } = applyChips(slotKey)
    // A chip picked in the popup marks its own levels instead.
    const marked = !picks.value.length && props.linked?.slot === slotKey
    if (!visible) return null
    return {
      slotKey,
      heading: headingFor(slotKey, slot.n, appLang.value, terms),
      numbers: numbers[slotKey],
      // The game shows a hero's starting energy on its ultimate. This is the
      // hero's own; what a later skill level adds is in that level's text.
      initialEnergy: slotKey === 'ultimate' && hero ? ownEnergy(hero) : undefined,
      slotTags,
      levels: slot.d.map((description, i) => ({ level: i + 1, description })),
      refinements: (slot.r ?? []).map((r) => ({ tier: r.t, description: r.d })),
      highlightLevels: marked ? props.linked?.levels : highlight,
    }
  }).filter((s): s is NonNullable<typeof s> => s !== null)
})

// Where a block sits when the page sets the skills in columns, as [half,
// group]. The halves sit side by side. On the widest windows the four groups
// take three columns, with the two middle groups in one.
const COLUMN_PLACE: Record<TagPin, readonly [number, number]> = {
  ultimate: [0, 0],
  skill2: [0, 0],
  skill3: [0, 1],
  mastery: [1, 0],
  ex: [1, 1],
  awakening: [1, 1],
  charm: [1, 1],
}
const [charmHalf, charmGroup] = COLUMN_PLACE.charm

const halves = computed(() => {
  const placed: (typeof sections.value)[][] = [
    [[], []],
    [[], []],
  ]
  for (const section of sections.value) {
    const [half, group] = COLUMN_PLACE[section.slotKey]
    placed[half][group].push(section)
  }
  return placed
})

// One charm is shared by several heroes, so its text is stored charm-keyed
// and resolved through the hero → charm mapping.
const charm = computed(() => {
  const entry = getCharmForHero(props.slug)
  if (!entry) return null
  const dict = language.value?.charms
  const texts = dict?.charms[entry.id]
  if (!dict || !texts) return null
  const { slotTags, highlight, visible } = applyChips('charm')
  if (!visible) return null
  const shared = entry.heroes
    .filter((h) => h !== props.slug)
    .map((h) => ({ name: heroDisplayName(h, props.lang), to: skillPath(props.lang, h) }))
  return {
    tierNames: dict.tiers,
    slotTags,
    tiers: texts.map((text, i) => ({ tier: i + 1, text })),
    highlightTiers: highlight,
    shared,
  }
})

// The skill route's guard warms a hero's notes before the page renders; the
// modal fetches them here and they show when they arrive.
const snippetComp = computed(() => getSkillNotes(props.slug))
// Notes that arrive above the linked skill push it down. A reader who has moved on
// stays put, and the few pixels the popup slides by as it opens are no move.
watch(snippetComp, async () => {
  const el = linkedEl()
  if (!el || Math.abs(el.getBoundingClientRect().top - linkedAt) > 10) return
  await nextTick()
  el.scrollIntoView()
})
watch(
  () => props.slug,
  (slug) => {
    loadSkillNotes(slug).catch((error: unknown) => {
      // The pre-render has no page to reload: the failure itself is the report.
      if (import.meta.env.SSR) throw error
      const { pathname, search, hash } = window.location
      if (isChunkLoadError(error)) reloadOntoCurrentBuild(pathname + search + hash)
    })
  },
  { immediate: true },
)

provide(
  SkillLangKey,
  computed(() => props.lang),
)
</script>

<template>
  <div v-if="!language || !locale" class="skill-empty" :lang="appLang">
    {{ i18n.t('app.skill-load-failed') }}
  </div>
  <article v-else ref="rootEl" class="skill-sections" :lang>
    <SkillReaderHeader
      :title="heroName"
      :facts="hero ? [gameLabel(hero.faction, appLang), gameLabel(hero.class, appLang)] : []"
      :chips="headerChips"
      :resettable="picks.length > 0"
      :guide
      :more
      :unfold
      @toggle="toggle"
      @clear="clear"
    >
      <!-- Page-only: the modal hosts its own globe in the header cluster. -->
      <template v-if="!inModal" #locale>
        <SkillLocaleMenu
          mode="links"
          :current="lang"
          :link-to="(locale) => skillPath(locale, slug)"
        />
      </template>
    </SkillReaderHeader>

    <!-- A block is a skill with its notes. The halves and groups around the
         blocks only take shape when the page sets the skills in columns. -->
    <div
      class="skill-blocks"
      :class="{ 'reading-columns': columns, 'balanced-columns': columns && picks.length > 0 }"
    >
      <div v-for="(half, h) in halves" :key="h" class="reading-columns-half">
        <div v-for="(group, g) in half" :key="g" class="reading-columns-part">
          <div v-for="section in group" :key="section.slotKey" class="skill-block">
            <!-- id anchors the search overlay's deep links (#ultimate, #ex, …). -->
            <SkillSection
              :id="section.slotKey"
              :class="{ linked: section.slotKey === linked?.slot }"
              :heading="section.heading"
              :numbers="section.numbers"
              :initial-energy="section.initialEnergy"
              :terms="language.terms"
              :slot-tags="section.slotTags"
              :levels="section.levels"
              :refinements="section.refinements"
              :highlight-levels="section.highlightLevels"
            />
            <div class="skill-notes">
              <component :is="snippetComp" v-if="snippetComp" :only="section.slotKey" />
              <SkillDuelLink
                v-if="hasDuelPart(slug, section.slotKey)"
                :part="slug"
                :name="curatedHeroName(slug, appLang)"
              />
            </div>
          </div>

          <div v-if="charm && h === charmHalf && g === charmGroup" class="skill-block">
            <!-- id anchors the search overlay's deep links (#charm). -->
            <SkillCharmSection
              id="charm"
              :heading="appLabel('charm', appLang)"
              :slot-tags="charm.slotTags"
              :tier-names="charm.tierNames"
              :tiers="charm.tiers"
              :highlight-tiers="charm.highlightTiers"
              :shared-label="appLabel('charm-shared', appLang)"
              :shared="charm.shared"
            />
          </div>
        </div>
      </div>
    </div>

    <SkillKeywordTooltip :lang :glossary="language.glossary" :container="rootEl" />
  </article>
</template>

<style scoped>
.skill-empty {
  padding: var(--spacing-lg);
  text-align: center;
  opacity: 0.6;
}

/* Keeps the heading clear of the popup's buttons when it opens here. */
.linked {
  scroll-margin-top: var(--spacing-2xl);
}

@media (min-width: 1220px) {
  .skill-blocks.reading-columns {
    margin-bottom: var(--spacing-lg);
  }

  .reading-columns::before,
  .reading-columns::after {
    top: var(--spacing-lg);
  }

  .reading-columns .skill-block {
    break-inside: avoid;
    padding-top: var(--spacing-lg);
  }

  .reading-columns .skill-block > .skill-section,
  .reading-columns .skill-block > .charm-section {
    margin: 0;
  }

  .reading-columns .skill-notes > :deep(:first-child) {
    margin-top: var(--spacing-lg);
  }

  .balanced-columns::before,
  .balanced-columns::after {
    display: none;
  }

  .balanced-columns .reading-columns-half,
  .balanced-columns .reading-columns-part {
    display: contents;
  }
}
</style>
