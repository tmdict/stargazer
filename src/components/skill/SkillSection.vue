<script setup lang="ts">
import { computed } from 'vue'

import SkillSectionHeader from './SkillSectionHeader.vue'
import IconArrowRight from '@/components/ui/IconArrowRight.vue'
import UpgradeIcon from '@/components/ui/UpgradeIcon.vue'
import type { SkillTerms, SlotNumbers } from '@/lib/types/skill'
import { skillMetaItems } from '@/utils/skillLabels'
import { highlightSkillText } from '@/utils/textHighlight'

interface LevelRow {
  level: number
  description: string
}

interface RefinementRow {
  tier: number
  description: string
}

const props = defineProps<{
  heading?: string
  // Cooldown and range, shown under the heading; labels are the skill-text
  // language's terms.
  numbers?: SlotNumbers
  terms?: SkillTerms
  initialEnergy?: number
  slotTags?: string[]
  levels: LevelRow[]
  refinements?: RefinementRow[]
  highlightLevels?: readonly number[]
  // A skill of one of several items on a page (SkillSectionHeader).
  nested?: boolean
}>()

const meta = computed(() => skillMetaItems(props.numbers, props.terms, props.initialEnergy))

const rendered = computed(() =>
  props.levels.map((l) => ({
    level: l.level,
    html: highlightSkillText(l.description),
    isUpgrade: l.level > 1,
    isTagged: props.highlightLevels?.includes(l.level) ?? false,
  })),
)

const renderedRefinements = computed(() =>
  (props.refinements ?? []).map((r) => ({
    tier: r.tier,
    html: highlightSkillText(r.description),
  })),
)
</script>

<template>
  <section class="skill-section">
    <SkillSectionHeader :heading :slot-tags :level="nested ? 'h4' : 'h2'" />
    <p v-if="meta.length" class="skill-meta reading-meta">
      <span v-for="item in meta" :key="item.before"
        >{{ item.before
        }}<span class="skill-meta-value"
          ><template v-for="(value, i) in item.values" :key="i"
            ><template v-if="i > 0"
              ><IconArrowRight class="skill-meta-arrow" aria-hidden="true" /><span
                class="visually-hidden"
                >→</span
              ></template
            >{{ value }}</template
          ></span
        >{{ item.after }}</span
      >
    </p>
    <!-- The build writes the page description from the `skill-level-desc`
         paragraphs (extractContentDescription in vite.config.ts). -->
    <div class="skill-levels">
      <div
        v-for="row in rendered"
        :key="row.level"
        class="skill-level"
        :class="{ upgrade: row.isUpgrade, tagged: row.isTagged }"
      >
        <div v-if="row.isUpgrade" class="skill-level-row">
          <span class="skill-level-badge">LV {{ row.level }}</span>
          <p class="skill-level-desc reading-secondary" v-html="row.html" />
        </div>
        <p v-else class="skill-level-desc" v-html="row.html" />
      </div>
      <div
        v-for="row in renderedRefinements"
        :key="`refine-${row.tier}`"
        class="skill-level upgrade refine"
      >
        <div class="skill-level-row">
          <span class="skill-level-badge refine-badge">
            <UpgradeIcon kind="refinement" />{{ row.tier }}
          </span>
          <p class="skill-level-desc reading-secondary" v-html="row.html" />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.skill-section {
  margin-block: var(--spacing-lg);
}

.skill-meta {
  display: flex;
  flex-wrap: wrap;
  column-gap: 18px;
  margin: 0 0 var(--spacing-sm);
}

.skill-meta-value {
  color: rgba(255, 255, 255, 0.92);
}

/* `middle` sets the icon's center on the lowercase letters' middle; digits
   stand taller, so a 1px lift centers it on them. */
.skill-meta-arrow {
  margin: 0 5px;
  vertical-align: middle;
  position: relative;
  top: -1px;
}

.skill-levels {
  display: flex;
  flex-direction: column;
}

.skill-level {
  padding: 6px 0;
  border-top: 1px dotted rgba(255, 255, 255, 0.12);
}

.skill-level:first-child {
  padding-top: 0;
  border-top: none;
}

.skill-level.tagged {
  margin: 0 calc(-1 * var(--spacing-md));
  padding: 6px var(--spacing-md);
  background: color-mix(in srgb, var(--color-accent) 8%, transparent);
}

.skill-level-row {
  display: flex;
  gap: 10px;
  align-items: flex-start;
}

.skill-level-badge {
  flex: 0 0 auto;
  line-height: calc(var(--reading-secondary-size) * var(--reading-leading));
  color: rgba(255, 255, 255, 0.55);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.skill-level-badge.refine-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.12em;
  color: var(--color-accent);
}

.skill-level-desc {
  margin: 0;
  white-space: pre-line;
  /* Some languages join a list of tiers with slashes, a word too long for a phone. */
  overflow-wrap: anywhere;
  flex: 1;
}
</style>
