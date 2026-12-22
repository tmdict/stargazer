<script setup lang="ts">
import GuidePortrait from '@/components/guide/GuidePortrait.vue'
import HelpMock from '@/components/help/HelpMock.vue'
import HelpScene from '@/components/help/HelpScene.vue'
import ControlButton from '@/components/ui/ControlButton.vue'
import DropdownSelect from '@/components/ui/DropdownSelect.vue'
import IconEdit from '@/components/ui/IconEdit.vue'
import IconFilePlus from '@/components/ui/IconFilePlus.vue'
import IconFilter from '@/components/ui/IconFilter.vue'
import IconImagePlus from '@/components/ui/IconImagePlus.vue'
import IconSearch from '@/components/ui/IconSearch.vue'
import IconUpload from '@/components/ui/IconUpload.vue'
import IconUser from '@/components/ui/IconUser.vue'
import PageControlsItem from '@/components/ui/PageControlsItem.vue'
import UpgradeDock from '@/components/ui/UpgradeDock.vue'
import UpgradeDockChip from '@/components/ui/UpgradeDockChip.vue'
import UpgradeDockLabel from '@/components/ui/UpgradeDockLabel.vue'
import UpgradeLayerChips from '@/components/ui/UpgradeLayerChips.vue'
import UpgradePill from '@/components/ui/UpgradePill.vue'
import { useHelpLocale } from '@/composables/useHelpLocale'
import { useNarrowViewport } from '@/composables/useNarrowViewport'
import { ATTR_PARAGON } from '@/lib/characters/attributes'
import { useGameDataStore } from '@/stores/gameData'
import { appLabel } from '@/utils/skillLabels'

const lang = useHelpLocale()
const label = (key: string): string => appLabel(key, lang.value)
const gameData = useGameDataStore()
// The real filter has no + on phones.
const narrow = useNarrowViewport()

// New rosters are auto-named "Roster N" in every language.
const ROSTER_NAME = 'Roster 1'

const HEROES = [
  { slug: 'frieren', paragon: 4, refinement: 4, owned: true },
  { slug: 'valen', paragon: 2, refinement: 2, owned: true },
  { slug: 'alna', paragon: 0, refinement: 0, owned: false },
  { slug: 'gerda', paragon: 1, refinement: 3, owned: true },
]
</script>

<template>
  <HelpScene>
    <template #from>
      <HelpMock :caption="label('rosters')">
        <div class="help-mock-bar wide-controls">
          <PageControlsItem place="top" grow>
            <DropdownSelect :label="ROSTER_NAME" lit />
          </PageControlsItem>
          <IconEdit :size="13" class="help-mock-muted" />
          <span class="help-mock-fill" />
          <PageControlsItem place="top" v-slot="{ placed }">
            <ControlButton v-if="placed" solid :label="label('roster-import-button')">
              <template #icon><IconImagePlus :size="13" class="btn-icon" /></template>
            </ControlButton>
          </PageControlsItem>
          <PageControlsItem place="more">
            <ControlButton variant="danger" compact :label="label('new')">
              <template #icon><IconFilePlus :size="13" class="btn-icon" /></template>
            </ControlButton>
            <ControlButton variant="secondary" compact :label="label('import')">
              <template #icon><IconUpload :size="13" class="btn-icon" /></template>
            </ControlButton>
          </PageControlsItem>
        </div>
        <UpgradeDock class="help-mock-dock wide-controls">
          <UpgradeDockLabel>{{ label('heroes') }}</UpgradeDockLabel>
          <span class="help-mock-chips">
            <PageControlsItem place="more">
              <UpgradeDockChip :label="label('all')" :tip="label('all')" />
            </PageControlsItem>
            <PageControlsItem place="danger">
              <UpgradeDockChip :label="label('clear')" danger :tip="label('clear')" />
            </PageControlsItem>
            <PageControlsItem place="settings" :order="1">
              <UpgradeDockChip :label="label('select')" :tip="label('select')" />
            </PageControlsItem>
          </span>
          <UpgradeDockLabel>{{ label('upgrades') }}</UpgradeDockLabel>
          <span class="help-mock-chips">
            <PageControlsItem place="settings" v-slot="{ placed }">
              <template v-if="placed">
                <DropdownSelect :label="label('upgrades')" />
                <DropdownSelect :label="label('mechanics')" />
              </template>
              <template v-else>
                <UpgradeLayerChips :lit="ATTR_PARAGON" />
                <UpgradeDockChip tip="+1">+1</UpgradeDockChip>
              </template>
            </PageControlsItem>
          </span>
        </UpgradeDock>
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
      <HelpMock :caption="label('heroes')">
        <div class="wide-controls">
          <PageControlsItem place="top" grow v-slot="{ placed }">
            <div class="help-mock-search" :class="{ placed }">
              <IconSearch :size="11" />{{ label('search-heroes-placeholder') }}
            </div>
          </PageControlsItem>
        </div>
        <div class="help-mock-bar wide-controls">
          <PageControlsItem place="settings">
            <DropdownSelect large lit :label="ROSTER_NAME">
              <template #icon>
                <IconUser :size="15" />
              </template>
            </DropdownSelect>
            <DropdownSelect
              large
              :label="label('mechanics')"
              :segment="narrow ? undefined : 'plus'"
            >
              <template #icon>
                <IconFilter :size="15" />
              </template>
            </DropdownSelect>
          </PageControlsItem>
        </div>
        <div class="help-heroes">
          <span v-for="hero in HEROES.filter((h) => h.owned)" :key="hero.slug" class="help-hero">
            <GuidePortrait :slug="hero.slug" :lang :size="34" />
            <UpgradePill :paragon="hero.paragon" :refinement="hero.refinement" />
          </span>
          <span class="help-hero">
            <img class="help-faction" :src="gameData.getIcon('faction-lightbearer')" alt="" />
            <UpgradePill :paragon="0" :refinement="0" reserved />
          </span>
        </div>
      </HelpMock>
    </template>
  </HelpScene>
</template>

<style scoped>
.help-mock-fill {
  flex: 1;
}

.help-mock-muted {
  color: var(--color-text-secondary);
}

/* Outweighs UpgradeDock's own layout. */
.help-mock .help-mock-dock {
  display: grid;
  grid-template-columns: auto 1fr;
  align-items: center;
  gap: 6px 10px;
  margin-bottom: 14px;
}

.help-mock-chips {
  display: flex;
  align-items: center;
  gap: 5px;
}

.help-mock-search {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 10px;
  padding: 5px 11px;
  overflow: hidden;
  white-space: nowrap;
  color: var(--color-text-secondary);
  background: var(--color-bg-raised);
  border: 1px solid var(--color-border-primary);
  border-radius: 10px;
  font-size: 0.85rem;
}

.help-mock-search.placed {
  min-height: var(--phone-control-height);
  margin: 0;
  border-width: 1.5px;
  border-radius: 999px;
}

.help-faction {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  box-shadow: 0 0 0 2px var(--color-bg-raised);
}
</style>
