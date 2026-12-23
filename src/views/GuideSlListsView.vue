<script setup lang="ts">
/* The Hero lists page: the lists the formation rules read, which a visitor
   can change and then copy or export. The site always places heroes by its
   own lists; a visitor's version stays in the browser until sent. A column
   of lists, the open one in the middle, addressed by the page's hash
   (#temp-buff), and the Add heroes panel on the right, below it where the
   window has no room. */

import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import ListsChanges from '@/components/guide/lists/ListsChanges.vue'
import ListsCompare from '@/components/guide/lists/ListsCompare.vue'
import ListsEditor from '@/components/guide/lists/ListsEditor.vue'
import ListsNav from '@/components/guide/lists/ListsNav.vue'
import ListsPool from '@/components/guide/lists/ListsPool.vue'
import BaseModal from '@/components/modals/BaseModal.vue'
import ControlButton from '@/components/ui/ControlButton.vue'
import DropdownSelect from '@/components/ui/DropdownSelect.vue'
import PageControls from '@/components/ui/PageControls.vue'
import PageControlsItem from '@/components/ui/PageControlsItem.vue'
import { provideListDrag, useListDrag } from '@/components/guide/lists/useListDrag'
import {
  createListEditor,
  provideListEditor,
  SITE_LISTS,
  useListWords,
} from '@/components/guide/lists/useListEditor'
import { opensElsewhere } from '@/composables/useDropdown'
import { useToast } from '@/composables/useToast'
import { SL_RULES_PATH } from '@/lib/guide'
import { listsExportFile, listsExportText, type ListProblem } from '@/lib/placement/listEdits'
import { useGameDataStore } from '@/stores/gameData'
import { setupSlListsContentMeta } from '@/utils/contentMeta'
import { downloadBlob, timestampedName } from '@/utils/download'

import '@/styles/columns.css'
import '@/styles/content.css'
import '@/components/guide/lists/lists.css'

const { lang, t, listName, groupLists, and } = useListWords()
setupSlListsContentMeta(lang)

// SSG-safe: the portraits are in the pre-rendered page.
useGameDataStore().initializeContentData()

const route = useRoute()
const router = useRouter()
const { success, error } = useToast()

// The first list of the column opens when the hash names none.
const first = computed(() => groupLists(Object.keys(SITE_LISTS))[0]?.names[0] ?? '')

// The hash and the stored lists are read only after mount: the baked page
// shows the site's lists, and the first client render has to match it.
const mounted = ref(false)
const current = computed(() => {
  const id = mounted.value ? route.hash.slice(1) : ''
  return Object.hasOwn(SITE_LISTS, id) ? id : first.value
})

const refuse = (problems: ListProblem[]): void =>
  void error(
    t('lists-refused', { problems: and(problems.map((problem) => t(`lists-problem-${problem}`))) }),
  )

const editor = createListEditor(current, { open: go, refuse })
provideListEditor(editor)
const page = useTemplateRef<HTMLElement>('page')
const drag = useListDrag(page, editor)
provideListDrag(drag)

const changesOpen = ref(false)
const compareOpen = ref(false)

// The history entry of the rules page the visitor came here from, which each
// list opened here carries on, so Back can return there past those lists.
function rulesEntry(): number | null {
  const state = window.history.state as {
    back?: unknown
    position?: unknown
    rulesAt?: unknown
  } | null
  if (typeof state?.rulesAt === 'number') return state.rulesAt
  return typeof state?.back === 'string' &&
    state.back.split('#')[0] === SL_RULES_PATH &&
    typeof state.position === 'number'
    ? state.position - 1
    : null
}

// Back returns to the rules page as the visitor left it when they came from
// it, and opens it fresh otherwise.
function back(event: MouseEvent, navigate: (event?: MouseEvent) => unknown): void {
  const rulesAt = rulesEntry()
  const position = (window.history.state as { position?: unknown } | null)?.position
  if (opensElsewhere(event) || rulesAt === null || typeof position !== 'number') {
    return void navigate(event)
  }
  event.preventDefault()
  router.go(rulesAt - position)
}

function go(name: string): void {
  changesOpen.value = false
  compareOpen.value = false
  void router.push({ hash: `#${name}`, state: { rulesAt: rulesEntry() } })
}

const sendable = computed(() => editor.sendable.value.length > 0)

const exportText = (): string =>
  listsExportText(listsExportFile(editor.lists.value, SITE_LISTS, new Date().toISOString()))

function download(): void {
  downloadBlob(
    new Blob([exportText()], { type: 'application/json' }),
    timestampedName('stargazer-lists', 'json'),
  )
}

async function copy(): Promise<void> {
  try {
    await navigator.clipboard.writeText(exportText())
    success(t('copied-clipboard'))
  } catch {
    error(t('lists-copy-failed'))
  }
}

function keepMine(): void {
  compareOpen.value = false
  editor.keepMine()
}

function takeSite(): void {
  compareOpen.value = false
  editor.takeSite()
}

function onKey(event: KeyboardEvent): void {
  const target = event.target as HTMLElement
  if (!(event.metaKey || event.ctrlKey) || target.matches('input, textarea, select')) return
  // An undo during a drag would move the entries the drop counts by.
  if (changesOpen.value || compareOpen.value || drag.dragging()) return
  const key = event.key.toLowerCase()
  if (key === 'z') (event.shiftKey ? editor.redo : editor.undo)()
  else if (key === 'y') editor.redo()
  else return
  event.preventDefault()
}

onMounted(() => {
  editor.load()
  mounted.value = true
  document.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => document.removeEventListener('keydown', onKey))
</script>

<template>
  <main
    ref="page"
    class="tool-page columns-page lists-page"
    @pointerdown="drag.onDown"
    @dragstart.prevent
  >
    <header class="page-text">
      <p class="back">
        <RouterLink v-slot="{ href, navigate }" :to="SL_RULES_PATH" custom>
          <a :href @click="back($event, navigate)"
            ><span aria-hidden="true">‹ </span>{{ t('back') }}</a
          >
        </RouterLink>
      </p>
      <h1 class="reading-title">{{ t('lists-title') }}</h1>
      <p class="intro">{{ t('lists-intro') }}</p>
    </header>

    <PageControls dark>
      <div class="page-panel tools wide-controls">
        <PageControlsItem place="settings">
          <ControlButton
            wide-class="lists-btn"
            variant="secondary"
            :label="t('lists-undo')"
            :disabled="!editor.past.length"
            :title="t('lists-undo-tip')"
            @click="editor.undo"
          />
          <ControlButton
            wide-class="lists-btn"
            variant="secondary"
            :label="t('lists-redo')"
            :disabled="!editor.future.length"
            :title="t('lists-redo-tip')"
            @click="editor.redo"
          />
        </PageControlsItem>
        <span class="spacer" />
        <PageControlsItem place="more">
          <ControlButton
            wide-class="lists-btn"
            variant="secondary"
            :label="t('export')"
            :disabled="!sendable"
            @click="download"
          />
          <ControlButton
            wide-class="lists-btn"
            variant="secondary"
            :label="t('copy')"
            :disabled="!sendable"
            @click="copy"
          />
        </PageControlsItem>
        <PageControlsItem place="settings" :order="-1">
          <ControlButton
            wide-class="lists-btn"
            :label="t('lists-my-changes')"
            @click="changesOpen = true"
          >
            <span class="count">{{ editor.changed.value.length }}</span>
          </ControlButton>
        </PageControlsItem>
      </div>

      <div v-if="editor.saveFailed.value || editor.notes.value.length" class="notes page-text">
        <div v-if="editor.saveFailed.value" class="lists-notice bad">
          <span>{{ t('lists-save-failed') }}</span>
        </div>
        <div v-for="(note, index) in editor.notes.value" :key="index" class="lists-notice">
          <span>{{
            t(`lists-note-${note.kind}`, {
              list: note.kind === 'gone' ? note.list : listName(note.list),
              n: note.kind === 'heroes' ? note.count : 0,
            })
          }}</span>
          <button type="button" class="lists-btn small" @click="editor.dismiss(index)">
            {{ t('close') }}
          </button>
        </div>
      </div>

      <p v-if="!editor.names.value.length" class="none page-text">{{ t('lists-none') }}</p>
      <div v-else class="columns-layout">
        <PageControlsItem place="top" grow v-slot="{ placed }">
          <DropdownSelect
            v-if="placed"
            floating
            :label="listName(current)"
            :title="t('lists-title')"
          >
            <template #default="{ close }">
              <ListsNav
                :current
                @go="
                  (name) => {
                    close()
                    go(name)
                  }
                "
              />
            </template>
          </DropdownSelect>
          <nav v-else class="page-panel columns-side wide-controls" :aria-label="t('lists-title')">
            <ListsNav :current @go="go" />
          </nav>
        </PageControlsItem>
        <section :id="current" class="page-panel columns-main lists-main">
          <ListsEditor @go="go" @compare="compareOpen = true" />
        </section>
        <aside
          class="page-panel columns-side lists-aside"
          data-drag="pool"
          :aria-label="t('lists-add-heroes')"
        >
          <ListsPool />
        </aside>
      </div>
    </PageControls>

    <BaseModal :show="changesOpen" :label="t('lists-my-changes')" @close="changesOpen = false">
      <ListsChanges @go="go" @export="download" @copy="copy" @close="changesOpen = false" />
    </BaseModal>
    <BaseModal :show="compareOpen" :label="t('lists-compare')" @close="compareOpen = false">
      <ListsCompare @keep="keepMine" @take="takeSite" @close="compareOpen = false" />
    </BaseModal>
  </main>
</template>

<style scoped>
.lists-page {
  --columns-top: 72px;
  --columns-height: calc(100vh - 88px);
}

.back {
  margin: 0 0 4px;
  font-size: 13px;
  line-height: 1.5;
  color: var(--reading-muted);
}

.back a {
  font-weight: normal;
  color: inherit;
}

.back a:hover {
  color: var(--color-accent);
}

.intro {
  max-width: 760px;
  margin: 4px 0 0;
  font-size: 14px;
  line-height: 1.5;
  color: var(--reading-muted);
}

.tools {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
}

.spacer {
  flex: 1;
}

.count {
  min-width: 20px;
  padding: 0 6px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.9);
  font-size: 12px;
  line-height: 18px;
  text-align: center;
  color: var(--color-primary-hover);
}

.notes .lists-notice:last-child {
  margin-bottom: 0;
}

.none {
  font-size: 14px;
  color: var(--reading-muted);
}

.lists-main {
  scroll-margin-top: 72px;
}

@media (max-width: 1100px) {
  .lists-aside {
    grid-column: -2 / -1;
    position: static;
    max-height: none;
  }
}

@media (max-width: 768px) {
  .columns-layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .lists-main {
    scroll-margin-top: 12px;
  }
}
</style>
