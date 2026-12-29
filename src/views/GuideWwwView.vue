<script setup lang="ts">
/* Who Would Win?: two teams of heroes at their levels, each with an optional
   artifact, and which should win and why from the PvP data file's model of
   recorded games (lib/pvp/www), worked out in the Supreme League worker
   (useSlEngine). The page starts with one such game, and Add game adds more,
   up to the five of a Supreme League match; with more than one, the result
   opens with each team's chance to win most of them. useWwwGames holds the
   games, and Screenshots fills all five from screenshots of the Supreme
   League's knockout list (WwwImportButton). A tap on a slot, then a
   hero in the grid, fills the slot. Wider than a tablet, a click on an empty
   slot also opens the board's hero picker under it, which fills the team's
   open slots in turn, as the board's popup fills a team's tiles; narrower, the
   grid is a bottom sheet and the tap opens it, as a board's tile tap does. As
   on a board, a click on a hero or an artifact takes it off. The result stays
   as it was made until Predict winner is pressed again or a game is removed.
   It is pre-rendered with its heading alone, and the games and the result are
   drawn after mount. */

import { computed, nextTick, ref, useTemplateRef } from 'vue'

import ArtifactSelectionPalette from '@/components/ArtifactSelectionPalette.vue'
import CharacterSelectionPalette from '@/components/CharacterSelectionPalette.vue'
import SlAbout from '@/components/guide/sl/SlAbout.vue'
import SlHead from '@/components/guide/sl/SlHead.vue'
import WwwGame from '@/components/guide/www/WwwGame.vue'
import WwwHeroGrid from '@/components/guide/www/WwwHeroGrid.vue'
import WwwImportButton from '@/components/guide/www/WwwImportButton.vue'
import WwwMatchResult from '@/components/guide/www/WwwMatchResult.vue'
import WwwResult, { type WwwShown } from '@/components/guide/www/WwwResult.vue'
import WwwTeamLevels from '@/components/guide/www/WwwTeamLevels.vue'
import BottomSheet from '@/components/ui/BottomSheet.vue'
import ClearButton from '@/components/ui/ClearButton.vue'
import ControlButton from '@/components/ui/ControlButton.vue'
import IconPlus from '@/components/ui/IconPlus.vue'
import IconSwap from '@/components/ui/IconSwap.vue'
import PageControls from '@/components/ui/PageControls.vue'
import PageControlsItem from '@/components/ui/PageControlsItem.vue'
import SelectionPopup from '@/components/ui/SelectionPopup.vue'
import { useSlFile } from '@/components/guide/sl/useSlFile'
import { useWwwGames, type WwwSlotAt } from '@/components/guide/www/useWwwGames'
import { useArmedConfirm } from '@/composables/useArmedConfirm'
import { useNarrowViewport } from '@/composables/useNarrowViewport'
import { useToast } from '@/composables/useToast'
import { compareCharacters } from '@/lib/filterOrder'
import type { Point } from '@/lib/layout'
import { WWW_GAMES, type WwwGame as WwwGameState } from '@/lib/pvp/www/match'
import { SIDES, type TeamSide, type WwwTeam } from '@/lib/pvp/www/panel'
import type { CharacterType } from '@/lib/types/character'
import { useGameDataStore } from '@/stores/gameData'
import { useI18nStore } from '@/stores/i18n'
import { setupWwwContentMeta } from '@/utils/contentMeta'

import '@/components/guide/sl/sl.css'
import '@/styles/content.css'

const i18n = useI18nStore()
setupWwwContentMeta(computed(() => i18n.currentLocale))

const gameData = useGameDataStore()
const {
  file: slFile,
  engine: { predict },
  heading,
  locked,
  mounted,
  heroes,
  ready,
  waiting,
  loadFailed,
  busy,
  run,
} = useSlFile()
const aboutOpen = ref(false)

const {
  games,
  target,
  fielded,
  heroIds,
  elsewhere,
  addGame,
  removeGame,
  selectSlot,
  toggleHero,
  unrecorded,
  setLevel,
  setTeamLevel,
  setArtifact,
  swapSides,
  clear,
  fill,
} = useWwwGames()

const sheetExpanded = ref(false)

const taken = computed(() => (target.value ? heroIds(target.value) : []))
const gridHeroes = computed(() => {
  if (!target.value) return heroes.value
  const out = elsewhere(target.value).heroes
  return heroes.value.filter((c) => !out.has(c.id))
})

const narrow = useNarrowViewport()
const heroPicker = ref<{ game: number; side: TeamSide; position: Point } | null>(null)
const pickerHeroes = computed(() => {
  const at = heroPicker.value
  if (!at) return []
  const on = heroIds(at)
  const out = elsewhere(at).heroes
  return heroes.value.filter((c) => !on.includes(c.id) && !out.has(c.id)).sort(compareCharacters)
})

const pickSlot = (at: WwwSlotAt, under: Point): void => {
  if (!selectSlot(at)) return
  if (!narrow.value) {
    heroPicker.value = { game: at.game, side: at.side, position: { x: under.x, y: under.y + 4 } }
    return
  }
  sheetExpanded.value = true
}

const { show: toast } = useToast()

const pickHero = (character: CharacterType): void => {
  const side = target.value?.side
  if (!toggleHero(character.id)) return
  sheetExpanded.value = false
  if (side && unrecorded(side, character.id)) toast(i18n.t('app.www-unrecorded'), 'info', 6000)
}

// The picker stays open while its team has an open slot.
const pickFromPicker = (character: CharacterType): void => {
  const at = heroPicker.value
  pickHero(character)
  if (target.value?.game !== at?.game || target.value?.side !== at?.side) heroPicker.value = null
}

const artifactPicker = ref<{ game: number; side: TeamSide; position: Point } | null>(null)
const pickArtifact = (game: number, side: TeamSide, under: Point): void => {
  if (games.value[game]![side].artifact !== null) {
    setArtifact({ game, side }, null)
    return
  }
  const open = artifactPicker.value
  artifactPicker.value =
    open?.game === game && open.side === side
      ? null
      : { game, side, position: { x: under.x, y: under.y + 4 } }
}
const pickerArtifacts = computed(() => {
  const at = artifactPicker.value
  if (!at) return []
  const out = elsewhere(at).artifacts
  return gameData.pickerArtifacts.filter((artifact) => !out.has(artifact.id))
})
const { armed: removeArmed, confirm: confirmRemove, disarm: disarmRemove } = useArmedConfirm()

const shown = ref<WwwShown[] | null>(null)
// A result asked for before a removal numbers its games as they were.
let removals = 0

// A game with anything in it goes on a second press. The open pickers, an
// armed remove and the result hold a game by its number, which a removal
// changes.
const dropGame = (game: number): void => {
  const filled = SIDES.some(
    (side) => games.value[game]![side].artifact !== null || heroIds({ game, side }).length > 0,
  )
  if (filled && !confirmRemove(String(game))) return
  disarmRemove()
  heroPicker.value = null
  artifactPicker.value = null
  removeGame(game)
  removals++
  shown.value = null
}

const fillGames = (next: (WwwGameState | null)[]): void => {
  disarmRemove()
  fill(next)
}

const pickedArtifact = (id: number): void => {
  const at = artifactPicker.value
  if (!at) return
  setArtifact(at, id)
  artifactPicker.value = null
}

const resultEl = useTemplateRef<HTMLElement>('result')

// Plain copies: the worker cannot take Vue's reactive objects.
const teamFor = (game: number, side: TeamSide): WwwTeam => {
  const team = games.value[game]![side]
  return {
    heroes: team.heroes.flatMap((hero) => {
      const character = hero && gameData.getCharacterById(hero.id)
      return hero && character ? [{ ...hero, faction: character.faction }] : []
    }),
    artifact: team.artifact,
  }
}

// One request a game; the worker answers them in turn.
const predictWinner = async (): Promise<void> => {
  const file = slFile()
  if (!file || !fielded.value) return
  const group = (kind: number | null) => (kind === null ? null : file.families[kind]!)
  await run(
    async () => {
      const asked = removals
      const made = await Promise.all(
        games.value.map(async (_, game) => {
          const panel = await predict({ a: teamFor(game, 'a'), b: teamFor(game, 'b') })
          return { panel, groups: { a: group(panel.kinds.a), b: group(panel.kinds.b) } }
        }),
      )
      if (asked === removals) shown.value = made
    },
    () => {
      shown.value = null
    },
  )
  await nextTick()
  // Reached from below, `nearest` would stop at the result's last line and
  // leave the chances above the window.
  const above = (resultEl.value?.getBoundingClientRect().top ?? 0) < 0
  resultEl.value?.scrollIntoView({ behavior: 'smooth', block: above ? 'start' : 'nearest' })
}
</script>

<template>
  <main class="tool-page sl-page www-page sheet-page">
    <!-- On the page background, which is dark in both looks. -->
    <div class="sl-top" data-theme="dark">
      <SlHead :title="i18n.t('app.www-title')" :records="heading" @about="aboutOpen = true" />
      <p v-if="heading?.retired" class="sl-line sl-note page-text">
        {{ i18n.t('app.www-previous-season') }}
      </p>
      <p v-if="loadFailed" class="sl-line sl-note page-text">
        {{ i18n.t('app.sl-load-failed') }}
      </p>
    </div>
    <SlAbout
      v-if="heading"
      :show="aboutOpen"
      page="www"
      :date="heading.date"
      :seasons="heading.seasons"
      @close="aboutOpen = false"
    />

    <section v-if="mounted" class="page-panel www-editor dark-content" data-theme="dark">
      <PageControls>
        <div class="www-fields">
          <div ref="result" class="www-result-slot">
            <template v-if="shown">
              <WwwMatchResult v-if="shown.length > 1" :games="shown" />
              <WwwResult v-else :panel="shown[0]!.panel" :groups="shown[0]!.groups" />
            </template>
          </div>
          <div class="www-games">
            <WwwGame
              v-for="(team, game) in games"
              :key="game"
              :game="team"
              :number="games.length > 1 ? game + 1 : null"
              :target="target?.game === game ? target : null"
              :remove-armed="removeArmed === String(game)"
              @slot="(side, slot, under) => pickSlot({ game, side, slot }, under)"
              @artifact="(side, under) => pickArtifact(game, side, under)"
              @level="(side, slot, attr, level) => setLevel({ game, side, slot }, attr, level)"
              @remove="dropGame(game)"
            />
            <PageControlsItem place="top">
              <ControlButton
                v-if="games.length < WWW_GAMES"
                class="www-add"
                wide-class="solid-btn sl-action"
                variant="secondary"
                text
                :label="i18n.t('app.www-add-game')"
                @click="addGame"
              >
                <template #icon><IconPlus /></template>
              </ControlButton>
            </PageControlsItem>
          </div>
          <div class="www-actions wide-controls">
            <!-- On a phone one menu holds both sides. -->
            <PageControlsItem place="top" v-slot="{ placed }">
              <WwwTeamLevels
                class="www-side-a"
                :sides="placed ? ['a', 'b'] : ['a']"
                :games
                @level="setTeamLevel"
              />
            </PageControlsItem>
            <div class="www-buttons">
              <PageControlsItem place="top"><WwwImportButton @fill="fillGames" /></PageControlsItem>
              <PageControlsItem place="more">
                <ControlButton
                  wide-class="solid-btn sl-action"
                  variant="secondary"
                  :label="i18n.t('app.swap-sides')"
                  @click="swapSides"
                >
                  <template #icon><IconSwap :size="14" /></template>
                </ControlButton>
              </PageControlsItem>
              <PageControlsItem place="danger"
                ><ClearButton confirm-first @click="clear"
              /></PageControlsItem>
              <PageControlsItem place="bar">
                <ControlButton
                  wide-class="solid-btn sl-action"
                  solid
                  :label="
                    i18n.t(
                      busy
                        ? 'app.www-predicting'
                        : waiting
                          ? 'app.sl-getting-ready'
                          : 'app.www-predict',
                    )
                  "
                  :disabled="!ready || !fielded || busy"
                  :aria-busy="busy"
                  @click="predictWinner"
                />
              </PageControlsItem>
            </div>
            <WwwTeamLevels class="www-side-b" :sides="['b']" :games @level="setTeamLevel" />
          </div>
        </div>
      </PageControls>
    </section>

    <BottomSheet v-if="mounted" v-model:expanded="sheetExpanded" :desktop-rail="false" over-bar>
      <WwwHeroGrid :characters="gridHeroes" :taken :locked @pick="pickHero" />
    </BottomSheet>

    <Teleport to="body">
      <SelectionPopup
        v-if="heroPicker"
        :label="i18n.t('app.pick-hero')"
        :position="heroPicker.position"
        @close="heroPicker = null"
      >
        <CharacterSelectionPalette
          :characters="pickerHeroes"
          :enter-hint="i18n.t('app.place-hero')"
          :locked
          touch-focus
          @pick="pickFromPicker"
        />
      </SelectionPopup>
      <SelectionPopup
        v-if="artifactPicker"
        :label="i18n.t('app.pick-artifact')"
        :position="artifactPicker.position"
        @close="artifactPicker = null"
      >
        <ArtifactSelectionPalette :artifacts="pickerArtifacts" @pick="pickedArtifact($event.id)" />
      </SelectionPopup>
    </Teleport>
  </main>
</template>

<style scoped>
.www-page {
  --www-result-max: 640px;
}

.www-editor {
  --www-cell-inset: 4px;
  color: var(--color-text-primary);
  padding: 14px 16px 16px;
}

/* Inside the panel rather than on it: in some browsers a container also holds
   what is fixed to the screen, and the phone's bar is in the panel. */
.www-fields {
  display: grid;
  justify-content: center;
  gap: 24px;
  container-type: inline-size;
}

.www-games {
  display: grid;
  gap: 18px;
}

.www-add {
  justify-self: center;
}

.www-actions {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 14px var(--spacing-sm);
  padding-inline: var(--www-cell-inset);
}

.www-side-a {
  justify-self: start;
}

.www-side-b {
  justify-self: end;
}

.www-buttons {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-sm);
}

.www-result-slot {
  padding-bottom: 18px;
  border-bottom: 1px solid var(--color-border-light);
  scroll-margin-top: var(--spacing-lg);
}

.www-result-slot:empty {
  display: none;
}

@container (max-width: 779px) {
  .www-actions {
    grid-template-columns: 1fr 1fr;
    padding-inline: 0;
  }
  .www-buttons {
    grid-row: 2;
    grid-column: 1 / -1;
  }
}

@media (max-width: 768px) {
  .www-editor {
    --controls-inset: 12px;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
    padding: 12px var(--controls-inset) 24px;
  }

  .www-fields {
    grid-template-columns: minmax(0, 1fr);
  }

  .www-games {
    justify-self: center;
  }
}
</style>
