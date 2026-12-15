<script setup lang="ts">
/* A season's report card on the guide index: its title links to the static
   report, with the season's most played team groups as chips. */

import { computed } from 'vue'

import GuidePortrait from '@/components/guide/GuidePortrait.vue'
import LinkHeading from '@/components/ui/LinkHeading.vue'
import { mostPlayedTeams, pvpReportHref, reportReadsIn } from '@/lib/pvp/summary'
import type { AppLocale } from '@/lib/types/i18n'
import type { PvpSeasonSummary } from '@/lib/types/pvp'
import { interpolate } from '@/utils/interpolate'
import { appLabel, pvpTeamName } from '@/utils/skillLabels'

const props = defineProps<{ summary: PvpSeasonSummary; lang: AppLocale }>()

const CHIP_COUNT = 6

const label = (key: string): string => appLabel(key, props.lang)
const title = computed(() => {
  const { season, league } = props.summary
  return `${interpolate(label('season'), { n: season })} ${
    league ? label('supreme-league-report') : label('pvp-report')
  }`
})
</script>

<template>
  <article class="page-panel guide-panel">
    <section class="content link-area">
      <LinkHeading :href="pvpReportHref(summary.season, lang)">
        {{ title }}
        <span v-if="summary.live" class="badge current">{{ label('current-season') }}</span>
        <span v-if="!reportReadsIn(summary, lang)" class="badge">{{ label('english') }}</span>
      </LinkHeading>
      <p class="guide-blurb">{{ label('pvp-report-blurb') }}</p>
      <div class="chips">
        <a
          v-for="team in mostPlayedTeams(summary, CHIP_COUNT)"
          :key="team.name.en"
          class="chip"
          :href="`${pvpReportHref(summary.season, lang)}#comps`"
        >
          <span class="stack">
            <GuidePortrait v-for="slug in team.heroes" :key="slug" :slug :lang :size="24" />
          </span>
          <span class="name">{{ pvpTeamName(team, lang) }}</span>
        </a>
      </div>
    </section>
  </article>
</template>

<style scoped>
.badge {
  display: inline-block;
  margin-left: 6px;
  padding: 0 7px;
  border: 1px solid rgba(255, 255, 255, 0.28);
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  line-height: 18px;
  color: rgba(255, 255, 255, 0.65);
  white-space: nowrap;
  vertical-align: middle;
}
.badge.current {
  border-color: color-mix(in srgb, var(--color-accent) 60%, transparent);
  color: var(--color-accent);
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 14px;
}

.chip {
  position: relative;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  max-width: 100%;
  padding: 3px 10px 3px 5px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
  text-decoration: none;
  transition: border-color 0.15s;
}
.chip:hover {
  border-color: color-mix(in srgb, var(--color-accent) 50%, transparent);
  color: #fff;
  text-decoration: none;
}

.stack {
  display: inline-flex;
  flex: none;
  padding-left: 2px;
}
.stack .disc + .disc {
  margin-left: -7px;
}

/* A name written out hero by hero can be wider than a phone. */
.name {
  overflow: hidden;
  min-width: 0;
  text-overflow: ellipsis;
}
</style>
