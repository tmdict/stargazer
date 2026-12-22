<script setup lang="ts">
import GuidePortrait from '@/components/guide/GuidePortrait.vue'
import SlIcon from '@/components/guide/sl/SlIcon.vue'
import SlLowestParagon from '@/components/guide/sl/SlLowestParagon.vue'
import SlPortrait from '@/components/guide/sl/SlPortrait.vue'
import HelpBoard from '@/components/help/HelpBoard.vue'
import HelpMock from '@/components/help/HelpMock.vue'
import HelpScene from '@/components/help/HelpScene.vue'
import TeamModePicker from '@/components/teams/TeamModePicker.vue'
import TeamVariantPicker from '@/components/teams/TeamVariantPicker.vue'
import ControlButton from '@/components/ui/ControlButton.vue'
import DropdownSelect from '@/components/ui/DropdownSelect.vue'
import IconImagePlus from '@/components/ui/IconImagePlus.vue'
import IconSparkle from '@/components/ui/IconSparkle.vue'
import PageControlsItem from '@/components/ui/PageControlsItem.vue'
import UpgradeDockLabel from '@/components/ui/UpgradeDockLabel.vue'
import UpgradePill from '@/components/ui/UpgradePill.vue'
import { useHelpLocale } from '@/composables/useHelpLocale'
import { useGameDataStore } from '@/stores/gameData'
import { interpolate } from '@/utils/interpolate'
import { appLabel } from '@/utils/skillLabels'

const lang = useHelpLocale()
const label = (key: string): string => appLabel(key, lang.value)
const gameData = useGameDataStore()

// New rosters are auto-named "Roster N" in every language.
const ROSTER_NAME = 'Roster 1'

const HEROES = [
  { slug: 'frieren', paragon: 4, refinement: 4, owned: true },
  { slug: 'valen', paragon: 4, refinement: 2, owned: true },
  { slug: 'alna', paragon: 0, refinement: 0, owned: false },
  { slug: 'koko', paragon: 3, refinement: 4, owned: true },
  { slug: 'gerda', paragon: 4, refinement: 4, owned: true },
  { slug: 'lyca', paragon: 2, refinement: 1, owned: true },
]

const TEAM = [
  { slug: 'frieren', at: [2, 0] as const },
  { slug: 'valen', at: [2, 1] as const },
  { slug: 'koko', at: [2, 2] as const },
  { slug: 'gerda', at: [2, 3] as const },
  { slug: 'lyca', at: [2, 4] as const },
]

const CORE = ['frieren', 'gerda']
const SWAP = { out: 'koko', options: ['odie', 'vala'] }

const characterId = (slug: string): number =>
  gameData.characters.find((c) => c.name === slug)?.id ?? 0
</script>

<template>
  <HelpScene>
    <template #from>
      <HelpMock :caption="label('sl-title')">
        <div class="help-mock-bar wide-controls">
          <UpgradeDockLabel>{{ label('sl-roster') }}</UpgradeDockLabel>
          <PageControlsItem place="top" grow>
            <DropdownSelect :label="ROSTER_NAME" lit />
          </PageControlsItem>
          <PageControlsItem place="top" v-slot="{ placed }">
            <ControlButton v-if="placed" solid :label="label('roster-import-button')">
              <template #icon><IconImagePlus :size="13" class="btn-icon" /></template>
            </ControlButton>
          </PageControlsItem>
          <PageControlsItem place="more" v-slot="{ placed }">
            <ControlButton v-if="placed" :label="label('export')" />
          </PageControlsItem>
        </div>
        <div class="help-mock-bar help-sl-choices wide-controls">
          <PageControlsItem place="settings">
            <TeamModePicker active-mode="5v5" :lang />
            <TeamVariantPicker
              active-mode="5v5"
              match="sl"
              :source-id="null"
              :has-content="false"
              :lang
            />
            <SlLowestParagon :model-value="0" :lang />
          </PageControlsItem>
          <PageControlsItem place="bar">
            <ControlButton
              class="generate-btn"
              wide-class="solid-btn help-sl-action"
              solid
              with-icon
              :label="label('sl-generate')"
            >
              <template #icon>
                <IconSparkle :size="16" class="generate-sparkle" aria-hidden="true" />
              </template>
            </ControlButton>
          </PageControlsItem>
        </div>
        <div class="help-heroes">
          <span v-for="hero in HEROES" :key="hero.slug" class="help-hero">
            <GuidePortrait
              :slug="hero.slug"
              :lang
              :size="34"
              :class="{ 'greyed-out': !hero.owned }"
            />
            <UpgradePill
              :paragon="hero.paragon"
              :refinement="hero.refinement"
              :reserved="!hero.owned"
            />
          </span>
        </div>
      </HelpMock>
    </template>

    <template #to>
      <HelpMock
        :caption="interpolate(label('sl-map'), { n: 1 })"
        class="dark-content"
        data-theme="dark"
      >
        <div class="help-sl-board">
          <HelpBoard :tokens="TEAM" />
          <!-- Under the middle of the board's bottom row, a quarter tile left
               of the board's own middle, as the page's sits under its board's. -->
          <div class="help-sl-stat"><SlIcon name="games" class="help-sl-small" /><b>28</b></div>
        </div>
        <div class="help-sl-aside">
          <SlIcon name="lock" class="help-sl-label" />
          <span class="help-sl-faces">
            <SlPortrait v-for="slug in CORE" :id="characterId(slug)" :key="slug" />
          </span>
          <SlIcon name="swap" class="help-sl-label" />
          <span class="help-sl-faces">
            <SlPortrait :id="characterId(SWAP.out)" />
            <SlIcon name="arrow" class="help-sl-arrow" />
            <SlPortrait v-for="slug in SWAP.options" :id="characterId(slug)" :key="slug" />
          </span>
        </div>
      </HelpMock>
    </template>
  </HelpScene>
</template>

<style scoped>
.help-sl-choices {
  flex-wrap: wrap;
}

.help-sl-board {
  width: 190px;
  margin: 4px auto 0;
}

.help-sl-board > .help-board {
  display: block;
  width: 100%;
}

.help-sl-aside {
  --pt: 28px;
  display: grid;
  grid-template-columns: auto auto;
  justify-content: center;
  align-items: center;
  gap: 8px 10px;
  margin-top: 12px;
}

.help-sl-stat {
  position: relative;
  right: calc(100% / 22);
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 4px;
  margin-top: 12px;
  font-size: 0.9rem;
}

.help-sl-small {
  width: 16px;
  height: 16px;
  color: var(--color-text-secondary);
}

.help-sl-label {
  width: 18px;
  height: 18px;
  color: var(--color-text-secondary);
}

.help-sl-faces {
  display: flex;
  align-items: center;
  gap: 6px;
}

.help-sl-arrow {
  width: 14px;
  height: 14px;
  color: var(--color-primary);
}
</style>
