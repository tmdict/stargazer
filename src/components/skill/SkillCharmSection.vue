<script setup lang="ts">
import { computed } from 'vue'

import SkillSectionHeader from './SkillSectionHeader.vue'
import { useI18nStore } from '@/stores/i18n'
import { highlightSkillText } from '@/utils/textHighlight'

const props = defineProps<{
  /** In the app locale, like `sharedLabel`; the tiers and names are in the
   * skill text's language. Left out where the host titles the charm itself. */
  heading?: string
  slotTags?: string[]
  /** Localized tier labels, Elite → Mythic order. */
  tierNames: string[]
  tiers: { tier: number; text: string }[]
  highlightTiers?: number[]
  sharedLabel?: string
  /** The other heroes sharing this charm: display name and skill page. */
  shared?: { name: string; to: string }[]
}>()

const i18n = useI18nStore()

// Badge tints index by tier, not by label text, so they hold in every content
// language.
const TIER_CLASSES = ['tier-elite', 'tier-epic', 'tier-legendary', 'tier-mythic'] as const

const rows = computed(() =>
  props.tiers.map(({ tier, text }) => ({
    tier,
    name: props.tierNames[tier - 1] ?? '',
    tierClass: TIER_CLASSES[tier - 1] ?? '',
    html: highlightSkillText(text),
    isTagged: props.highlightTiers?.includes(tier) ?? false,
  })),
)
</script>

<template>
  <section class="charm-section">
    <SkillSectionHeader v-if="heading" :heading :slot-tags :lang="i18n.currentLocale" />
    <div class="charm-tiers">
      <div v-for="row in rows" :key="row.tier" class="charm-tier" :class="{ tagged: row.isTagged }">
        <span class="charm-tier-badge" :class="row.tierClass">{{ row.name }}</span>
        <p class="charm-tier-desc reading-secondary" v-html="row.html" />
      </div>
    </div>
    <p v-if="sharedLabel && shared?.length" class="charm-shared">
      <span :lang="i18n.currentLocale">{{ sharedLabel }}:</span>
      <template v-for="(hero, i) in shared" :key="hero.to"
        >{{ i > 0 ? ', ' : ' ' }}<RouterLink :to="hero.to">{{ hero.name }}</RouterLink></template
      >
    </p>
  </section>
</template>

<style scoped>
.charm-section {
  margin: var(--spacing-lg) 0;
}

.charm-tier {
  padding: 6px 0;
  border-top: 1px dotted rgba(255, 255, 255, 0.12);
}

.charm-tier:first-child {
  padding-top: 0;
  border-top: none;
}

.charm-tier.tagged {
  margin: 0 calc(-1 * var(--spacing-md));
  padding: 6px var(--spacing-md);
  background: color-mix(in srgb, var(--color-accent) 8%, transparent);
}

.charm-tier-badge {
  display: block;
  margin-bottom: 2px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.tier-elite {
  color: var(--tier-elite-text);
}

.tier-epic {
  color: var(--tier-epic-text);
}

.tier-legendary {
  color: var(--tier-legendary-text);
}

.tier-mythic {
  color: var(--tier-mythic-text);
}

.charm-tier-desc {
  margin: 0;
  white-space: pre-line;
}

.charm-shared {
  margin: var(--spacing-sm) 0 0;
  font-size: 12.5px;
  color: rgba(255, 255, 255, 0.45);
}
</style>
