<script setup lang="ts">
import { computed, inject, nextTick, onMounted, provide, ref, useTemplateRef, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

import SkillCharmSection from './SkillCharmSection.vue'
import SkillDuelLink from './SkillDuelLink.vue'
import SkillKeywordTooltip from './SkillKeywordTooltip.vue'
import SkillSection from './SkillSection.vue'
import SkillLocaleMenu from '@/components/ui/SkillLocaleMenu.vue'
import { useNarrowViewport } from '@/composables/useNarrowViewport'
import { getCharmForHero, loadCharacters } from '@/lib/dataLoader'
import { guidePath } from '@/lib/guide'
import { hasDuelPart } from '@/lib/hd/interactions'
import { inMenus, ownEnergy } from '@/lib/mechanics'
import { skillPath } from '@/lib/skillPath'
import {
  chipActive,
  chipPick,
  headingTags,
  heroChips,
  pinnedLevels,
  toggleChip,
  usablePicks,
  type TagChip,
} from '@/lib/tags'
import type { AppLocale, SkillLocale } from '@/lib/types/i18n'
import { SLOT_ORDER, type TagPick, type TagPin } from '@/lib/types/skill'
import { useI18nStore } from '@/stores/i18n'
import { isChunkLoadError, reloadOntoCurrentBuild } from '@/utils/chunkRecovery'
import { ContentInModalKey, setupSkillContentMeta } from '@/utils/contentMeta'
import { interpolate } from '@/utils/interpolate'
import {
  appLabel,
  curatedHeroName,
  headingFor,
  heroDisplayName,
  tagPickLabel,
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
  // Chips to open on: a hero list's tag filter, the Mechanics guide's picks.
  initialChips?: readonly TagPick[]
  // The skill page on a wide window sets the skills in columns.
  columns?: boolean
}>()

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
const chips = heroChips(tags, vocabulary)
const numbers = getSkillNumbers(props.slug)

const heroName = computed(() => heroDisplayName(props.slug, props.lang))

const initial = (props.initialChips ?? []).map((pick) => chipPick(pick, vocabulary))
// A pick this hero does not satisfy would hide every slot, so those are left off.
const picks = ref<readonly TagPick[]>(usablePicks(tags, initial))

// A hero can have too many mechanics for one glance, so the page shows those the
// filter menus offer, and the Mechanics guide holds the rest. A tag the page was
// opened on shows as well. On the guide itself, a link to it would only leave the
// popup, so all of them show, after the tags picked there. A phone has no room for
// that above the skills, so there the rest unfold in place.
const onGuide = useRoute().name === 'guide-mechanics'
const linked = new Set(initial.map(({ tag }) => tag))
const isFirst = ({ tag }: TagPick): boolean =>
  linked.has(tag) || (inMenus(tag) && !(onGuide && linked.size > 0))
const ordered = onGuide
  ? [...chips.filter(({ tag }) => linked.has(tag)), ...chips.filter(({ tag }) => !linked.has(tag))]
  : chips
const others = ordered.filter((chip) => !isFirst(chip))
// The link counts mechanics as the guide lists them, whatever chips their modifiers
// make, and the button the chips it brings.
const extra = onGuide ? others.length : new Set(others.map(({ tag }) => tag)).size

const phone = useNarrowViewport()
const unfolded = ref(false)
// Settled once, so that turning a tablet never hides a chip that is on.
onMounted(() => (unfolded.value = onGuide && !phone.value))
const shows = (pick: TagPick): boolean => unfolded.value || isFirst(pick)
const shownChips = computed(() => ordered.filter(shows))

const chipsEl = useTemplateRef<HTMLElement>('chipsEl')
// The button leaves the page, so the focus goes to the first chip it brought.
async function unfold() {
  unfolded.value = true
  await nextTick()
  const first = chipsEl.value?.querySelectorAll('button')[ordered.indexOf(others[0])]
  first?.focus({ preventScroll: true })
}

const chipKey = (chip: TagChip): string => `${chip.tag}:${chip.mods.join(',')}`

function toggle(chip: TagChip) {
  picks.value = toggleChip(picks.value, chip)
}

// A click on the header around the chips. One on a link follows it, and goes on
// to the popup, which closes.
function clearChips(event: MouseEvent) {
  if (event.target instanceof Element && event.target.closest('a')) return
  if (picks.value.length > 0) picks.value = []
}

// Chips filter whole slots, not rows: an upgrade line reads only against the
// levels before it, so a tagged row is never shown alone.
function applyChips(pin: TagPin) {
  const filter = usablePicks(tags, picks.value)
  const slotTags = headingTags(tags, vocabulary, pin)
    .filter(shows)
    .map((tag) => tagPickLabel(tag, appLang.value))
  const highlight = pinnedLevels(tags, filter, pin)
  return { slotTags, highlight, visible: filter.length === 0 || highlight.length > 0 }
}

const sections = computed(() => {
  const terms = language.value?.terms
  if (!locale.value || !terms) return []
  return SLOT_ORDER.map((slotKey) => {
    const slot = locale.value![slotKey]
    if (!slot) return null
    const { slotTags, highlight, visible } = applyChips(slotKey)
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
      highlightLevels: highlight,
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

// Delegation root for the glossary-keyword tooltips: the [data-kw] spans sit
// in SkillSection's v-html output, so the host listens on the article.
const rootEl = ref<HTMLElement | null>(null)

// The skill route's guard warms a hero's notes before the page renders; the
// modal fetches them here and they show when they arrive.
const snippetComp = computed(() => getSkillNotes(props.slug))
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
    <div class="skill-header" :class="{ resettable: picks.length > 0 }" @click="clearChips">
      <div class="skill-title-row">
        <h1 class="skill-hero-name">{{ heroName }}</h1>
        <!-- Page-only: the modal hosts its own globe in the header cluster. -->
        <SkillLocaleMenu
          v-if="!inModal"
          class="skill-locale-menu"
          mode="links"
          :current="lang"
          :link-to="(locale) => skillPath(locale, slug)"
          @click.stop
        />
      </div>

      <div v-if="chips.length > 0" ref="chipsEl" class="skill-chips" :lang="appLang">
        <button
          v-for="chip in shownChips"
          :key="chipKey(chip)"
          type="button"
          class="skill-chip"
          :class="{ 'is-active': chipActive(picks, chip) }"
          @click.stop="toggle(chip)"
        >
          {{ tagPickLabel(chip, appLang) }}
        </button>
        <button
          v-if="onGuide && extra > 0 && !unfolded"
          type="button"
          class="skill-chip more"
          :aria-label="interpolate(appLabel('mechanics-more-here', appLang), { n: extra })"
          @click.stop="unfold"
        >
          +{{ extra }}
        </button>
        <RouterLink
          v-else-if="extra > 0 && !onGuide"
          class="skill-chip more"
          :to="{ path: guidePath('mechanics'), query: { hero: slug } }"
          :aria-label="interpolate(appLabel('mechanics-more', appLang), { n: extra })"
        >
          +{{ extra }}
        </RouterLink>
      </div>
    </div>

    <!-- A block is a skill with its notes. The halves and groups around the
         blocks only take shape when the page sets the skills in columns. -->
    <div class="skill-blocks" :class="{ 'reading-columns': columns, filtered: picks.length > 0 }">
      <div v-for="(half, h) in halves" :key="h" class="reading-columns-half">
        <div v-for="(group, g) in half" :key="g" class="reading-columns-part">
          <div v-for="section in group" :key="section.slotKey" class="skill-block">
            <!-- id anchors the search overlay's deep links (#ultimate, #ex, …). -->
            <SkillSection
              :id="section.slotKey"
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

.skill-title-row {
  display: flex;
  align-items: flex-start;
  gap: var(--spacing-md);
}

.skill-locale-menu {
  margin-left: auto;
}

.skill-hero-name {
  margin: 0 0 var(--spacing-md);
  text-align: left;
}

.skill-header.resettable {
  cursor: pointer;
}

.skill-chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-xs);
  margin-bottom: var(--spacing-md);
  padding-bottom: var(--spacing-sm);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.skill-chip {
  padding: 4px 12px;
  border-radius: 999px;
  border: 1px solid color-mix(in srgb, var(--color-accent) 40%, transparent);
  background: transparent;
  color: var(--color-accent);
  font-size: 12px;
  line-height: 1.4;
  cursor: pointer;
  transition:
    background-color 0.15s,
    color 0.15s;
}

.skill-chip.more {
  border-style: dashed;
  text-decoration: none;
}

.skill-chip:hover {
  background: color-mix(in srgb, var(--color-accent) 10%, transparent);
}

.skill-chip.is-active {
  background: var(--color-accent-active);
  color: #fff;
  border-color: var(--color-accent-active);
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

  .skill-blocks.reading-columns.filtered {
    display: block;
    column-count: 2;
    column-rule: var(--reading-column-rule);
  }

  .filtered::before,
  .filtered::after {
    display: none;
  }

  .filtered .reading-columns-half,
  .filtered .reading-columns-part {
    display: contents;
  }
}

@media (min-width: 1900px) {
  .skill-blocks.reading-columns.filtered {
    column-count: 3;
  }
}
</style>
