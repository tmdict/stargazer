# Architecture

Stargazer is an AFK Journey arena planner built with Vue 3, TypeScript, Pinia and vite-ssg. Two ideas organize the code. Game rules live in `src/lib/` and import no Vue or Pinia, so they run unchanged in tests and in the web workers. And each board is one self-contained object, so the Arena (one board) and the Teams page (up to five) share all of their board code.

Each system has its own doc under `docs/architecture/`; the index is in `AGENTS.md`.

## Layers

```
┌────────────────────────────────────────────────────────────┐
│ Views and components   src/views/   src/components/        │
│ HomeView (/)   TeamsView (/teams)   SkillView   GuideView  │
└─────────────┬────────────────────────────────┬─────────────┘
              ▼                                ▼
┌───────────────────────────┐    ┌───────────────────────────┐
│ Composables               │    │ Stores (Pinia)            │
│ useGridContext: the board │    │ useGrids: N boards, built │
│ a component stands on     │───▶│ by gridContext            │
│ useDragDrop, useLongPress,│    │ active-board facades,     │
│ useSelectionState, ...    │    │ gameData, i18n            │
└─────────────┬─────────────┘    └─────────────┬─────────────┘
              ▼                                ▼
┌────────────────────────────────────────────────────────────┐
│ Domain  src/lib/               ◀───  Utilities  src/utils/ │
│ grid, hex, characters/, pathfinding, storage, viewport,    │
│ skills/, teams/, import/, seasonal,  localeLoader,         │
│ dataLoader                           imageLoader           │
└────────────────────────────────────────────────────────────┘
```

Arrows show import direction.

| Layer                | Path                                            | Imports                                             | Never imports                                      |
| -------------------- | ----------------------------------------------- | --------------------------------------------------- | -------------------------------------------------- |
| Views and components | `src/views/`, `src/components/`, `src/content/` | composables, stores, lib, utils                     |                                                    |
| Composables          | `src/composables/`                              | stores, lib, utils, workers                         | `.vue` components                                  |
| Stores               | `src/stores/`                                   | other stores, lib, utils                            | composables, components                            |
| Workers              | `src/workers/`                                  | lib, other workers                                  | everything else                                    |
| Domain               | `src/lib/`                                      | lib, `src/data/` JSON, the data pack in `src/pack/` | Vue, Pinia, stores, composables, components, utils |
| Utilities            | `src/utils/`                                    | lib, utils, Vue reactivity, the data pack           | composables, components                            |

A few exceptions are deliberate. `src/stores/mapEditor.ts` imports the `useArenaPick` composable, which holds the Arena's map pick, and no other store imports a composable. `src/utils/contentMeta.ts` reads the i18n store, and every other utility is store-free. Two utilities read `src/content/`: `guideMenu.ts` takes the list of PvP seasons from it, and `skillNotes.ts` loads the skill notes. `useThumbnailExport` imports the `TeamPreview` component it renders off-screen for a picture, and `usePreviewImages` takes its types from `BoardThumbnail`. The domain imports no utility but `fileStem`, which only cuts a file's name out of its path, so it knows nothing of the browser page around it. The one thing it takes from `src/locales/` is which buffs have a text, by their files' names (`mapModeLists.ts`).

Only composables start the workers a page uses and talk to them (`useImportEngine`, `useShopEngine`, `useSlEngine`).

The code in `src/lib/pvp/` that the PvP team generator and Who Would Win? share is split by job into `data/` (the data file and its shape check), `model/` (the model's answers), `generator/` (the set search) and `www/` (Who Would Win?'s result). Each folder imports only from the folders before it in that order, so both pages read the file and the model through the same code. The rules in `leaveOut.ts`, beside the folders and importing none of them, say which heroes a generated set leaves out at their levels: the always-on ones (below Supreme+, or under three EX stars), and on the generator page a lowest paragon the visitor picks, which starts at 0+ on each visit and is kept nowhere. A hero left out stays in the roster as it is, and the generator's result says how many the rules left out. Who Would Win? brings a hero the always-on rules leave out in at Supreme+ with six stars.

## Boards

`createGridContext` (`src/stores/gridContext.ts`) builds one board: its `Grid`, its `SkillManager`, map, artifact slots, upgrade levels, derived values such as layout and closest targets, and the operations that change it. A board is an Arena board or an Honor Duel board, and the rules that differ between the two ask its kind ([Honor Duel](./architecture/HONOR_DUEL.md#the-board)). Its watchers run in their own effect scope, so disposing a board leaves nothing behind.

`useGrids` (`src/stores/grids.ts`) holds the boards, which one is active, the settings every board shares (hex size, team view, invert, perspective), and the rules that span boards: a hero or artifact can appear once per team across the whole page, and a drop may move a unit between boards. The single-board stores (`useGridStore`, `useCharacterStore`, `useArtifactStore`) forward to the active board, so Arena code never needs a board id. Board components read their own board with `useGridContext()`.

## From a tap to the screen

```
  tap, click or drag on a board
             │
             ▼
  event layer on top of the SVG ──▶ component events / useDragDrop
             │
             ▼
  component handler ──▶ board operation (GridContext)
                        or cross-board rule (useGrids)
             │
             ▼
  src/lib/characters: check the rules, then change the Grid
  inside executeTransaction (every step or none)
             │
             ▼
  SkillManager.updateActiveSkills re-derives every active skill
             │
             ▼
  computed values (placements, targets, overlays) ──▶ layers redraw
             │
             └──▶ watchers: phantimal faction check, autosave
```

SVG has no z-index, so the board draws its layers in order and puts an invisible layer on top to catch input ([Board Input](./architecture/DRAG_AND_DROP.md)). A board layer only reports input with a component event; `GridManager` owns the state change. `executeTransaction` (`src/lib/characters/transaction.ts`) stops at the first step that fails and undoes the earlier ones in reverse, so a half-finished move never reaches the screen. The board wraps `SkillManager` in `reactive`, so its computed values re-read when a skill changes what the manager holds.

## Where state is stored

Everything persists in the browser's `localStorage` under `stargazer.*` keys. Each key's exact shape, with an example, lives in the doc of the feature that owns it:

| Key                                                                     | Holds                                                                           | Shape in                                                  |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------------- |
| `stargazer.arena`                                                       | the Arena board, as a binary link payload                                       | [URL Serialization](./architecture/URL_SERIALIZATION.md)  |
| `stargazer.arena.variant`                                               | the mode of the Arena's map pick, `sl`, `sa`, `gd` or `tr`                      | [Grid](./architecture/GRID.md#map-editor)                 |
| `stargazer.hd.board`                                                    | the Arena page's Honor Duel board, as its link text                             | [Honor Duel](./architecture/HONOR_DUEL.md#the-board-link) |
| `stargazer.season`                                                      | the season the Arena board was last cleaned for                                 | [Seasonal Content](./architecture/SEASONAL.md)            |
| `stargazer.teams.mode`, `.active.<mode>`, `.display`, `.saved`, `.sort` | Teams modes, working boards, toggles, library, sort                             | [Teams](./architecture/TEAMS.md)                          |
| `stargazer.rosters`, `stargazer.rosters.active`                         | the roster library and the active roster                                        | [Teams](./architecture/TEAMS.md)                          |
| `stargazer.sync`                                                        | the connected Google account and the notes of the last Drive sync               | [Teams](./architecture/TEAMS.md#drive-sync)               |
| `stargazer.import.names`                                                | the team import's record names                                                  | [Screenshot Import](./architecture/IMPORT.md)             |
| `stargazer.import.learned`                                              | the screenshot imports' learned faces                                           | [Screenshot Import](./architecture/IMPORT.md)             |
| `stargazer.skillLocale`, `stargazer.recentHeroes`                       | skill text language, recent heroes                                              | [Skills](./architecture/SKILLS.md#stored-preferences)     |
| `stargazer.tags.expanded`                                               | whether the lists show the mechanic filter as chips or as a menu                | [Skills](./architecture/SKILLS.md#stored-preferences)     |
| `stargazer.prefs`                                                       | device preferences                                                              | below                                                     |
| `stargazer.locale`                                                      | the app language, `"en"`, `"ja"`, `"ko"` or `"zh"`; anything else reads as `en` | here                                                      |
| `stargazer.flags`                                                       | one-time flags, each the date it happened                                       | below                                                     |
| `stargazer.fits`                                                        | the points Generate's fit checks found, for later visits                        | [Placement](./architecture/PLACEMENT.md)                  |
| `stargazer.placement.lists`                                             | a visitor's changed hero lists from the Hero lists page                         | [Placement](./architecture/PLACEMENT.md)                  |

The one `sessionStorage` key, `stargazer.chunk-recovery`, is covered in [Pre-Rendering](./architecture/PRE_RENDERING.md). Every reader falls back to a default when it cannot read a value, and the next write replaces what was there. Readers ignore fields they do not know, and the next write drops them, except in `stargazer.prefs`, where a write keeps every field but its own. The Data popup's Clear data removes every `stargazer.*` key from `localStorage` and reloads the page (`clearSiteStorage` in `src/utils/storage.ts`), so a visitor whose stored data stops a page from loading can start over without the browser's own settings.

`stargazer.prefs` holds two fields, `gridInfo` for Grid Info and `theme` for the site's look. In `gridInfo` a missing or non-boolean field takes its default, and `hover` and `rules` are never both true: a stored value with both true reads as `hover` on and `rules` off. `theme` is `"light"` or `"dark"`, written only when the visitor picks a look. While it is missing or holds anything else, the site follows the device's setting. The example shows the Grid Info defaults with the dark look picked:

```json
{
  "gridInfo": {
    "master": false,
    "tileIds": true,
    "hover": false,
    "rules": true,
    "heroCard": false,
    "upgrades": false,
    "targeting": false,
    "coordinates": false,
    "heroSkin": false,
    "buffTiles": true
  },
  "theme": "dark"
}
```

`stargazer.flags` holds every "has this happened" flag as one object, each entry a date as plain text such as `2026-11-06`. A reader takes only the entries `src/utils/flags.ts` lists, an entry that is not a date reads as unset, and a write drops everything else, so retiring a flag is removing its name from that list.

| Entry      | Holds                                                                                                                                                        |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `whatsNew` | The date of the What's New edition last opened, written when the popup opens. While it is missing or another date, the top bar's What's New tab shows a dot. |

```json
{
  "whatsNew": "2026-11-06"
}
```

Only links (`?g=`) and the Arena board use the binary format; everything else stores the JSON interchange format ([URL Serialization](./architecture/URL_SERIALIZATION.md)). Stored data is never migrated per season. Instead, every Teams page load passes through `normalizeTeamPayload`, which fixes the shape and drops other seasons' content ([Seasonal Content](./architecture/SEASONAL.md)), and the Arena board is cleaned once per season change.

## Rules that apply everywhere

Window size is read only through `src/utils/viewport.ts`. ESLint bans `window.innerWidth` and `innerHeight` elsewhere, because they include classic scrollbars that fixed overlays are not laid out against.

The light and dark looks are colour tokens in `src/styles/variables.css`, with light values on `:root` and dark values under `[data-theme='dark']`. A script in the head of `index.html` sets `data-theme` on `<html>` before the first paint, from `theme` in `stargazer.prefs` or else the device's setting, and `useTheme` takes it over after mount. An element carrying its own `data-theme` takes that look's tokens inside it whatever the site's look. A token defined from another token takes its value where it is defined, so the dark block declares such tokens again. Content that stays dark in both looks and draws its own surfaces also carries the `dark-content` class, whose surface tokens are set on `:root` alone so that the region's own dark block cannot reset them.

Every modal uses `useScrollLock`, `useFocusTrap` and `useOverlay` through `BaseModal`: page scrolling locks while it is open, focus stays inside and returns to the opener, and Escape or a click outside closes it.

Windows, popups and menus close on Escape or a click outside through `useOverlay`, which keeps the open ones in order. An Escape closes only the last one opened and goes no further, so what is under it stays as it is. An info tooltip closes on the same key and lets it through, and a drawer opened by hovering hears it last. A click counts as outside only when its press also began there, and a click beside a popup over a window leaves the window open. A control that answers Escape itself, such as a name being edited, calls `preventDefault`, and the bottom sheet closes only on an Escape nothing else has answered.

An element that is not a button but acts as one has the button role, a place in the Tab order and `clickOnKey` (`src/utils/keyboard.ts`), which turns Enter and Space into a click. A handler that has to tell that click from a pointer's uses `isKeyClick`. An element removed from the page loses the focus to the page's top, so a control that takes away what holds the focus moves it on. Apart from a text field, what holds the focus shows it only to someone using the keyboard, so its styles go on `:focus-visible`. `src/styles/base.css` holds SVG shapes to the same rule. What takes the focus as it opens gives it back through `holdFocus`, which shows it again only if it showed before, so a button pressed with the mouse stays unmarked whatever was typed in the window it opened.

Four popups open from a link on any page: `?popup=` followed by `about`, `data`, `contact` or `whatsNew`, as in `/teams?popup=data` or `/?lang=zh&popup=about` (`src/composables/usePopupLink.ts`). While one is open the address carries its name, and closing it takes the name out. The name never enters the router's location: a guard takes it off the navigation that brings it, and the address bar gets it through `history.replaceState`. So opening or closing a popup adds no step for Back, and Back never lands on a popup. Any other value, or `popup` given twice, opens nothing.

A tab with a `to` is a link to another page: it stands in the row like the others, has no content of its own, and the arrow keys pass over it. The Teams page has one to the team generator. On a phone the Teams page shows no tabs, and its Image Stitcher opens in a window from the "more" menu.

The lists inside a tab are its secondary tabs. The tab names them, `TabView` draws them outside the scrolling content, and the page that hosts the tabs holds which one is open. The Arena tab of the Arena and Teams pages holds the heroes, seasonal, charms and maps lists this way (`src/components/ArenaLists.vue`), and the Honor Duel tab its three. They are a row under the main tabs, as tall as theirs (`--tab-row-height`), and on a phone they share its width evenly. In a bottom sheet, a row that scrolls sideways marks itself with `data-sheet-no-drag`: a swipe along it that drifts down would otherwise pull the open sheet shut.

A tap never shows an action button's tooltip; info-only triggers show theirs on tap (`useHoverTooltip`, `useInfoTip`). Touch is decided for each event (`isTouchHover` in `src/utils/pointer.ts`), so a mouse keeps its hover on a device that also has a touchscreen.

Text carries its language in the `lang` attribute, and nothing else decides how a language is treated. `<body lang>` is the app locale (`src/stores/i18n.ts`), so everything the app draws reads as that language wherever it is mounted. Text in another language, such as a skill article, declares its own. `<html lang>` is the page's language, which on a skill page is the skill text's, for the document head and for crawlers. Browsers pick fonts and screen readers pick a voice from the same attribute, and per-language styling in `src/styles/base.css` keys off it.

### Page controls

A page writes each button, menu and picker once, where its wide layout wants it, in a `PageControlsItem` that names its place on a phone. There the surrounding `PageControls` puts it in rows that are the same on every page (`src/composables/usePageControls.ts`).

| Place      | Holds                                                                                                                         |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `top`      | What the page works on (a roster, a team, a map) or its search, then one or two frequent actions                              |
| `settings` | Choices that change what the page shows or makes, most used first, and actions on the list below them, such as Select or Undo |
| `filters`  | The faction and class icons above a hero list                                                                                 |
| `bar`      | The page's main action, one or two at most, then link, copy, download and the boards' Clear as icons                          |
| `more`     | Actions used now and then, under "⋯"                                                                                          |
| `danger`   | Anything else that deletes or clears, whatever its place in the wide layout; also under "⋯"                                   |
| `note`     | The link to Help and any paragraph that explains the controls, last under "⋯"                                                 |

A page with a single setting, or with nothing to name in `top`, puts its settings in `top` instead. A phone may leave a control's word out for an icon, but never uses another word than the wide layout.

The Formation engine rules page is the one exception. It is a text to read, and its only control is the button that opens its list of rules, which it lays out itself (`src/styles/columns.css`).

Only the phone layout is shared, because the wide layouts differ for good reasons (a dock, a sticky bar, a column beside a board). A list of controls as data, drawn by one component in both layouts, would need an option for every popup, badge and two-step confirm a control carries. The settings row scrolls sideways rather than wrapping, so that the content starts at the same height whatever the language or the number of settings.

Four things to watch for:

- On a `sheet-page` the bar is fixed to the bottom edge of the screen, and the sheet stands on it, so the page's main action is in one place whether the sheet is open or closed. The page passes `over-bar` to its `BottomSheet`, except the Skills page, which has no bar. A press on the bar closes the open sheet, since its buttons act on what the sheet covers. A bar written inside the sheet, as on the team generator, is moved beside it. The closed sheet shows only the start of its content, such as the top half of its tabs, since a press on it opens the sheet and never reaches a control. The heights of the bar and of the closed sheet are in `variables.css` and again in `useBottomSheet.ts`, which needs them as numbers. Safari 26 and later on an iPhone ends the page 16px above its floating address bar, a strip no page can draw in or measure, so there the bar keeps 4px under its buttons instead of 12px. A script in the head of `index.html` tells that browser by its user agent and sets `data-floating-toolbar` on `<html>`. Some browsers hold a fixed element inside an ancestor that has a `container-type`, so none may stand around the bar.
- The menu under "⋯" tells a two-step confirm by its `confirm-armed` class. A row with a confirm of another kind would close the menu before its second press.
- That menu stays mounted while closed, because its rows own file dialogs and popups that outlive the press that opened them.
- Until a pre-rendered page starts, it holds room for each row that an item names, except the bar, so that the content below stays put. An item outside a `wide-controls` box is also drawn where it stands during that time, and an item that draws nothing on a phone holds a room that closes again.

## Content and data

Page text written for the site lives in `src/content/`, while skill text for all languages comes with the data pack. Game data (`src/data/`) loads through `src/lib/dataLoader.ts` and dictionaries (`src/locales/`) through `src/utils/localeLoader.ts`, except files that the modules using them import directly: three files of single values, `maps.json`, `grid.json` and `upgrades.json`, Honor Duel's map, shop and Trial lists and the names of its items and shop products ([Honor Duel](./architecture/HONOR_DUEL.md#where-the-content-comes-from)), and the words that one page or list alone shows, so that they load with it, such as what each mechanic means (`mechanicMeaning.ts`). The first three are data contracts, so their field names don't change without the owner's approval. PvP reports come with the data pack and are published at build time ([Pre-Rendering](./architecture/PRE_RENDERING.md)).
