<script setup lang="ts">
/* The review's tabs, one per screenshot, named by its map: a row for each kind
   of screenshot the import has, a formation shot's tab with its team. The bar
   sticks to the top of the window, so another map opens without scrolling back
   to the cards. Each tab says how many things its review still asks, or that
   nothing is left. */

import { computed } from 'vue'

import IconCheckCircle from '@/components/ui/IconCheckCircle.vue'
import { shownTeam, type TeamShotStatus } from '@/components/teams/teamShotStatus'
import { shotMapIndex, type ImportShot } from '@/composables/useTeamImport'
import type { ShotKind } from '@/lib/import/screens/match/types'
import { teamLabelKey } from '@/lib/types/team'
import { useI18nStore } from '@/stores/i18n'

const { shots, mapCount, status } = defineProps<{
  shots: readonly ImportShot[]
  mapCount: number
  status: (shot: ImportShot) => TeamShotStatus
}>()

const selectedId = defineModel<string | null>('selectedId', { required: true })

const i18n = useI18nStore()

const KINDS: readonly { kind: ShotKind; label: string }[] = [
  { kind: 'result', label: 'app.import-results' },
  { kind: 'formation', label: 'app.import-formations' },
  { kind: 'replay', label: 'app.import-replay' },
]

// A row holds a tab per map, as wide as a hero card under it.
const ROW = 5

interface Tab {
  id: string
  // From 0; null while the screenshot has no map.
  mapIndex: number | null
  team: string | null
  // Null once nothing is left to check.
  mark: string | null
  tone: TeamShotStatus['tone']
  title: string
}

const tabOf = (shot: ImportShot): Tab => {
  const { text, tone, count } = status(shot)
  const team = shownTeam(shot)
  const waiting = tone === 'plain' || tone === 'busy'
  return {
    id: shot.id,
    mapIndex: shotMapIndex(shot, mapCount),
    team: team === null ? null : i18n.t(teamLabelKey(team)),
    mark: tone === 'done' ? null : waiting ? '…' : String(count ?? '!'),
    tone,
    title: `${shot.name} · ${text}`,
  }
}

// Team before map, so that one team's tabs stand together.
const order = (shot: ImportShot): number =>
  (shownTeam(shot) ?? 0) * (mapCount + 1) + (shotMapIndex(shot, mapCount) ?? mapCount)

const rows = computed(() =>
  KINDS.flatMap(({ kind, label }) => {
    const tabs = shots
      .filter((shot) => shot.kind === kind)
      .sort((a, b) => order(a) - order(b))
      .map(tabOf)
    return tabs.length ? [{ kind, label: i18n.t(label), tabs }] : []
  }),
)
</script>

<template>
  <div class="tabs">
    <div v-for="row in rows" :key="row.kind" role="group" :aria-label="row.label">
      <span v-if="rows.length > 1" class="tabs-label">{{ row.label }}</span>
      <div class="tabs-row" :class="{ dense: row.tabs.length > ROW }">
        <button
          v-for="tab in row.tabs"
          :key="tab.id"
          type="button"
          class="tab"
          :class="{ on: tab.id === selectedId }"
          :aria-pressed="tab.id === selectedId"
          :title="tab.title"
          @click="selectedId = tab.id"
        >
          <span class="tab-name">
            <span class="tab-word">{{ i18n.t('app.import-map') }}</span>
            {{ tab.mapIndex === null ? '?' : tab.mapIndex + 1 }}
          </span>
          <span v-if="tab.team" class="tab-team">{{ tab.team }}</span>
          <span class="tab-mark" :class="tab.tone">
            <IconCheckCircle v-if="tab.mark === null" :size="14" />
            <template v-else>{{ tab.mark }}</template>
          </span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Wider than the review by its own padding, so its tabs line up with the hero
   cards that scroll under it. A sticky box stops at the scroller's padding,
   so the offset takes the overlay's back off to reach the window's edge. */
.tabs {
  position: sticky;
  top: calc(-1 * var(--overlay-pad));
  z-index: 3;
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 0 calc(-1 * var(--spacing-sm));
  padding: var(--spacing-sm);
  border-radius: var(--radius-large);
  background: var(--float-dark-background);
}

.tabs-label {
  display: block;
  margin-bottom: 3px;
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--import-label);
}

.tabs-row {
  display: grid;
  grid-template-columns: var(--import-columns);
  gap: var(--spacing-sm);
}

.tabs-row.dense {
  grid-template-columns: repeat(10, minmax(0, 1fr));
  gap: 4px;
}

.tab {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-width: 0;
  min-height: var(--import-control-height);
  padding: 4px 6px;
  border: 1px solid var(--import-border);
  border-radius: var(--radius-medium);
  background: var(--import-surface);
  color: var(--import-text);
  font: inherit;
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;
  transition: border-color var(--transition-fast);
}

.tab:hover {
  border-color: var(--import-border-strong);
}

.tab.on {
  border-color: var(--color-accent);
  box-shadow: 0 0 0 1px var(--color-accent);
}

.tab-name {
  flex: none;
  white-space: nowrap;
}

.tab-team {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tab-mark {
  flex: none;
  min-width: 18px;
  padding: 0 5px;
  border-radius: 999px;
  font-size: 0.72rem;
  line-height: 18px;
  text-align: center;
  color: var(--import-text-dim);
}

.tab-mark.done {
  display: inline-flex;
  justify-content: center;
  padding: 0;
  color: var(--import-good);
}

.tab-mark.warn {
  background: var(--import-warn);
  color: #1a1a1a;
}

.tab-mark.error {
  background: var(--import-bad);
  color: #1a1a1a;
}

.dense .tab {
  gap: 4px;
  padding: 4px 2px;
  font-size: 0.74rem;
}

.dense .tab-word {
  display: none;
}

/* On a phone held sideways the bar would cover half the screen. */
@media (max-height: 500px) {
  .tabs {
    position: static;
  }
}

@media (max-width: 720px) {
  .tabs-row,
  .tabs-row.dense {
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 4px;
  }

  .tab,
  .dense .tab {
    flex-wrap: wrap;
    gap: 0 5px;
    padding: 4px 2px;
  }

  .tab-word {
    display: none;
  }

  .tab-team {
    order: 1;
    flex-basis: 100%;
    font-size: 0.66rem;
    text-align: center;
  }
}
</style>
