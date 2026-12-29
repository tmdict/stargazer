# Skills

A hero's skills reach the site in two forms, each a system of its own. [The skill engine](#the-skill-engine) runs them on the boards as tile paints, arrows, lines and companions. [Skill text](#skill-text-and-pages) is the words of each skill, which the Skills pages, the popups and search load from the data pack in the reader's language. A third part covers the [mechanic tags](#mechanic-tags) in the hero data files, which hero lists, skill chips and the Mechanics guide filter by.

## The skill engine

Placed units carry abilities that paint tiles, draw arrows and lines, or spawn companions. The skill engine keeps that state correct while units are placed, moved, swapped and removed, on several boards at once, when two skills may paint the same tile and a failed activation must leave the board as it was.

### How it fits together

```
┌────────────────────┐      ┌────────────────────┐      ┌────────────────────┐
│ Grid components    │      │ useGridContext     │      │ lib/characters     │
│ GridManager,       │─────▶│ one per board:     │─────▶│ place, move, swap, │
│ GridTiles,         │      │ Grid, SkillManager │      │ remove, each in    │
│ SkillTargeting     │      │ and computeds      │      │ a transaction      │
└────────────────────┘      └────────────────────┘      └────────────────────┘
           ▲                           │                           │
           │                           │ creates with              │
           │ computeds                 │ store lookups   activate, │
           │ re-read on                │               deactivate, │
           │ skill change              ▼                    update │
           │                ┌────────────────────┐                 │
           │                │ SkillManager       │                 │
           └────────────────│ active skills,     │◀────────────────┘
                            │ paint refcounts,   │
                            │ targets, lines     │
                            └────────────────────┘
                                       ▲
                                       │ definition     self-register when
                                       │ by base id     skill.ts globs them
                            ┌────────────────────┐      ┌────────────────────┐
                            │ registry           │◀─────│ characters/*.ts    │
                            │ one Skill per hero │      │ seasonal/*.ts      │
                            └────────────────────┘      └────────────────────┘
```

Each board's context (`src/stores/gridContext.ts`) owns a `Grid` and a `SkillManager` and hands both to the character operations. The Pinia `character` store only forwards to the active board, for the Arena picker. Boards, contexts and id ranges are covered in [Grid](./GRID.md).

### Registry and skill lifecycle

The registry (`src/lib/skills/registry.ts`) holds one `Skill` per base hero. Skill files register themselves as an import side effect: the eager `import.meta.glob` calls at the bottom of `skill.ts` load `characters/*.ts` and `seasonal/*.ts`. The registry stores `SkillBase<unknown>`, and `skill.ts` binds it to `SkillContext` through typed wrappers, because `SkillContext` refers to `SkillManager` and a direct import would be circular.

A synergy copy or a Trial copy runs its base hero's skill. Only the definition lookup strips the band (`decomposeUnitId`), while every piece of instance state stays keyed by the placed id, so a builder must read `ctx.characterId` and never the id in its own config.

`SkillManager` is a plain class, one per board. The board wraps it in `reactive`, so its computeds re-derive when a skill changes the manager's maps. Instance state is keyed `characterId-team`, so the same unit can be active on both teams.

Place, move, swap and remove run their tile changes and skill hooks inside `executeTransaction` (`src/lib/characters/transaction.ts`). When `onActivate` throws, `activateCharacterSkill` drops the entry and returns false, and the transaction rolls the whole operation back. `updateActiveSkills` isolates each skill in its own try/catch so one failure cannot leave the rest stale, and a unit that vanished without going through removal is fully deactivated so its companions and capacity change are not leaked. Companions cannot be placed directly: only a skill creates them ([Companions](./skills/COMPANION.md)).

### Lookups

A skill that needs data-store facts reads them from `ctx.lookups`, never from the store. `SkillLookups` (`factionOf`, `classOf`, `isMelee`, `seasonalTargeting`, `opensWith`) is injected into each `SkillManager` by its board (`BOARD_LOOKUPS`), so a test can supply hero facts of its own.

`opensWith` gives what protects a unit before any unit acts, for the skills that [pass over](./skills/TARGETING.md#units-a-pick-passes-over) whoever cannot be picked.

`seasonalTargeting` reports whether a phantimal's data file sets `"targeting": true`, which gates its Spirit Mark ([Seasonal Content](./SEASONAL.md#spirit-marks-and-the-targeting-switch)).

### Builders and composition

`src/lib/skills/utils/builders.ts` covers the common shapes: one target with an optional arrow, one highlighted tile, a set of drawn effects (tile paints, lines and unit badges), and companions. Target helpers are documented in [Targeting](./skills/TARGETING.md).

The registry allows one skill per character, so a hero with several behaviors decorates a base skill. `withEffects` writes the tile paints, lines and unit badges its `calculate` returns after the base hooks on activate and update, and clears them before the base on deactivate. Elijah-Lailah, for example, is a companion skill decorated with its tiles and lines. `createEffectsSkill` is the same decorator over an empty base. A skill no builder fits passes a hand-written object to `registerSkill`.

A companion's id is `N × COMPANION_ID_OFFSET + characterId`, so lookups resolve it to its main hero. The synergy and phantimal bands mirror this arithmetic, so it holds inside them too ([Seasonal Content](./SEASONAL.md)). `createCompanionSkill` raises team capacity by its count unless `raisesCapacity: false`, which a phantimal uses because it holds no team slot.

### Paint channels and lines

A tile has two paint channels, `tileColorModifiers` for the border and `tileFillModifiers` for the fill. Each maps a hex to its colors with a refcount per color, so independent skills can paint the same color on one tile and one skill's cleanup never removes another's paint. Kulu depends on this, since its two teams' zones overlap. `paintTiles` takes off everything the instance painted last time and paints the new set, and `TilePaint.fill` picks the channel for both the add and the remove, so a tile always leaves the channel it entered.

Lines are not shared between skills, so `setSkillLines` replaces the instance's set outright, and the renderer draws the flattened list. A `SkillLine` runs between hex centers by default, or between hex corners with `fromCorner` and `toCorner`, which is how tile edges, zone outlines and lane boundaries are drawn. A tile edge is drawn as an outline just inside its tile, or with `edge` as a dashed border on the edge at a border's width, for a tile that continues the skill's bordered area.

A skill that acts on a group of tiles it does not paint, such as the band Zandrok outlines or the three lanes Thane duels in, also returns those tiles from `withEffects`' `calculate` as its `zone`. Nothing draws a zone. `getMarkedTiles` gives the tiles a skill instance acts on, those it paints, those of the units it badges and its zone, each once, which the placement engine reads ([Placement](./PLACEMENT.md)).

Every effect color comes from `SKILL_COLORS` (`utils/colors.ts`), referenced by name, so a hue shared across heroes changes in one place. Each entry is a CSS variable with a value for each look (`src/styles/variables.css`), so an effect sets its color through `style`, never an SVG attribute.

### Unit badges

A unit badge is an icon in a colored disc on a portrait's rim (`UnitBadge.vue`). Each source has its own spot: a skill's badge sits upper left, a skill-mode button upper right, and an effect a unit holds only one of, a Spirit Mark, at the top (`spot: 'top'`). The Spirit Mark's crown has no disc: it is gold with a white edge. An effect that picks units shows as a badge on them, one that covers ground as tile paint, and one that runs from unit to unit as an arrow or a line. The lower right stays free because the rows of the perspective view overlap there.

A skill shows badges the way it draws lines: the `badges` that `withEffects`' `calculate` returns replace the instance's list on activate and update and are cleared on deactivate.

What identifies a unit shows whatever the Skills toggle says: the picture a skill draws a unit with (a companion, or Elijah alone) and a skill-mode button. What pictures a skill's effect shows only while the toggle is on: tile paints, arrows, lines and skill badges.

### Hiding one unit

The Skills chip's list turns off what one unit or artifact draws. The hidden keys are one set in the `grids` store, shared by every board on the page, and each board's computeds ask `SkillManager` for what is left, so the renderers need no check of their own. A hero and its synergy copy share a key.

A hidden unit's paint comes off a copy of the refcounts, so a color another skill paints on the same tile stays. That needs to know who painted what, so every tile paint goes through `paintTiles`. The set is never stored or serialized.

### Skill modes

Some heroes enter battle in one of several modes the player picks beforehand, such as Dunlingr's Bell of Order (Spellbind or Curelock). `SKILL_MODES` (`src/lib/skills/skillModes.ts`) lists them per base hero id: an icon key, and per mode an app locale key for its game name and a `SKILL_COLORS` color.

A placed hero's mode is hero attribute 3 (`ATTR_SKILL_MODE`, [Grid](./GRID.md#hero-upgrade-attributes)), whose value is the mode's position in that list. Position 0 is the default and is never written, so a hero in its default mode has no row. Each list is append-only: a mode is never reordered or removed, and a new one goes at the end. The 4-bit value field allows 16 modes per hero. A value past a hero's last mode reads as the last mode, and a row for any id without an entry drops, including companion and synergy ids, since the lookup takes the exact id. Rosters never store a mode. A saved team with Valen at P4 and Dunlingr set to Curelock:

```json
{
  "boards": [
    {
      "c": [
        [13, 43, 1],
        [16, 57, 1]
      ],
      "u": [
        [1, 43, 1, 4],
        [1, 57, 3, 1]
      ],
      "m": "arena1"
    }
  ],
  "mode": "1v1",
  "season": 8
}
```

A mode changes no targeting, only colors: the hero's arrows take the current mode's color, and a button with the mode's icon sits on the portrait as a [unit badge](#unit-badges). A synergy copy has no button and draws the default mode's color.

### Artifact targeting

Some artifacts act on specific units, such as Enlightening on the rearmost ally, and draw arrows from their slot's host cell (`artifactHostHex`). This is not a Skill. A skill belongs to a placed unit and lives with its placement, while an artifact belongs to board-level slot state and has no hex for the lifecycle to track. Each board instead derives `artifactArrows` as a computed over both slots and the grid, the same way the closest-target arrows are derived, so no place, move or remove path needs wiring.

`ARTIFACT_TARGETING` (`src/lib/skills/artifact.ts`) is keyed by artifact name, which the board looks up from the artifact id in the slot. A rule receives the team whose slot holds the artifact and may pick units on either team, using the same whole-team helpers as hero skills (`frontmostUnit`, `frontmostUnits`, `rearmostUnit` in `src/lib/skills/utils/distance.ts`), so phantimals and companions count the same way. Seasonal ids are reused, so keying by name keeps a rule left over from an old season from drawing for the artifact that takes its id.

An artifact that picks as the battle begins has a check of its own in `ARTIFACT_CHECKS`, so Enlightening and Ironwall pass over an ally nobody can pick, with the same dashed arrow a hero draws. The others first act later, when the protections of the start may be over, so they have none.

`GridArrow` prefixes its SVG marker id with the board id, because marker ids are document-wide and the Teams page renders several boards.

The table only draws arrows. An artifact side effect such as a spawned unit or a capacity change would need skills to take a caster-agnostic source, since the table has no lifecycle.

## Skill text and pages

The `/skills` browser, skill modal and pre-rendered `/<code>/skill/<slug>` pages share a skill reader. The Skills section has a page as well for each [other kind of unit or item](#phantimals-artifacts-and-honor-duel) the game describes. Skill text and hero names follow the text locale (`SKILL_LOCALES`), while chips and app controls follow the chrome locale (`APP_LOCALES`). No skill language ships in the main bundle, but pre-rendered pages must have their text ready for a single render pass.

### Page layout

One view (`SkillsBrowser`) draws every Skills page: the reader, and a panel that holds the hero list or the icons of another kind under a row of tabs. A tab changes the list in the panel alone, and a pick in a list opens its page. The panel then shows the list of the page it is on, whichever way the page was opened. `skillsMenu` (`src/utils/skillsMenu.ts`) lists the kinds once for the tabs and for the menu under Skills in the top bar.

In a baked page the tabs are links to the pages, because search engines find no others there to the pages of the other kinds.

Above the phone layout (769px and wider), the panel is a drawer at the right edge of the window. A page gives the reader the whole width and opens the drawer from a tab on the edge, named after the list in it. `/skills` has nothing to read, so it holds the drawer open, and so does an address that names no hero. At 768px and under the panel is the phone's pull-up sheet, which starts open on `/skills` alone. A pick closes either one, the hero or item already shown included; a pick that opens in another browser tab, and a press on one of the panel's tabs, leave it as it is.

On a window 1220px wide or more, every page sets its text in two columns, three from 1900px.

Each skill of a hero has a fixed column, so a skill sits in the same place for every hero and opening a note never moves another skill. The markup stays in reading order and wraps the skills in two halves of two groups each. Two columns show the halves side by side. Three columns dissolve the halves and place the four groups on a grid, with the two middle groups stacked in the middle column. The outer groups span every row of that grid and its last row is flexible, so a tall outer column lengthens the last row instead of pushing the middle groups apart. CSS multi-column with forced breaks was rejected: Firefox ignores a forced column break and balances the columns, which moves skills from hero to hero. While a tag chip filters the skills, the page does use balanced multi-column (`balanced-columns`), since only the matching skills remain, and so does a page of items, each group of items by itself. The halves, the groups (`reading-columns-part`) and the divider lines are the `reading-columns` classes in `src/styles/content.css`, which the Glossary page shares; a divider shows only beside a column that holds something.

The layout is CSS over one markup, with no script choosing the column count, so the pre-rendered page has the same shape as the one the browser rebuilds. The index's held drawer is as tall as the page's content area for the same reason. The drawer a tab opens follows the page down, so script measures the room under it, which changes as the page scrolls.

The drawer wraps the panel in three elements that only take shape above the phone layout. At 768px and under they are `display: contents`, which leaves the panel as the sheet it was.

`useHoverDrawer` holds the drawer's open state. Three of its rules exist for reasons the code does not show:

- Closing slides the tab back, which the browser reports as the pointer entering it when the pointer has not moved, so hover stays off until the pointer moves. The tab also takes no pointer while it slides, since a mouse still moving after a pick would catch it on its way.
- A dropdown opened from the drawer counts as part of it even when its panel floats outside, and closing the drawer closes those dropdowns only. The pointer may have left for another menu, which has to stay open.
- The held drawer is the same drawer with nothing able to close it until a hero or an item is picked. Hover is still followed while it is held, because the pick puts the tab on the page, possibly under the pointer.

### Phantimals, artifacts and Honor Duel

Each of these kinds has one page that lists all of its units or items with their full text, in every skill-text language:

| Page                 | Address                       | Grouped by                                                                          |
| -------------------- | ----------------------------- | ----------------------------------------------------------------------------------- |
| Phantimals           | `/<code>/skills/phantimals`   | season                                                                              |
| Artifacts            | `/<code>/skills/artifacts`    | season, newest first, then those the game keeps                                     |
| Honor Duel units     | `/<code>/skills/hd/units`     | creatures, then links to the heroes the mode's shop sells and its Trial Cards bring |
| Honor Duel artifacts | `/<code>/skills/hd/artifacts` | one list                                                                            |
| Honor Duel equipment | `/<code>/skills/hd/equipment` | tier                                                                                |

`SKILL_KINDS` (`src/lib/skillKinds.ts`) is the one list of these pages, which the router, the build, the tabs and the menu read. `skillItems` (`src/utils/skillItems.ts`) lists a page's items with their pictures, names and text. Honor Duel's part of it is a module of its own (`skillItemsDuel.ts`), so that the mode's catalog and text load only for a page that shows them. A list starts from the data files and never from the text, since the text also holds the artifacts the game has switched off.

`#<name>` on one of these addresses links to one item, by its data file's name, which is the same in every language: `/en/skills/hd/equipment#iron-medal`. The page marks the item, a change of language keeps it, and a link to an item the chips hide clears them.

A page looks like a hero's: the title and the tag chips are one component (`SkillReaderHeader`), and an item's name stands in the heading row of a skill (`SkillSectionHeader`), with its picture before it and its tags, each with its modifiers, after it. The facts about a hero or an item (a faction and a class, a season, an artifact's stats) stand beside the name on its baseline (`SkillName`), on every page, popup and card that names one. The popups of the items share `SkillItemDetails` for the name and all under it. A hero's or an item's popup is held at the top of the window, so its chips stay in place when one of them shortens the text.

The chips at the top of a page narrow the text of that page. One chip on its own is in the page's address, which makes it the [link](#mechanic-links) to what the page shows. With none in the address, the page opens unfiltered. The list in the panel has the [mechanic filter](#the-mechanic-filter) of every list, which narrows its icons alone, stays while the panel shows another list and is not in the address. Neither changes the other, on these pages as on a hero's: the chips choose what to read (`useTagChips`, which the pages and the popups share), and the list's filter whom to pick (`useListFilters`, which every list shares).

The route's guard loads what a page shows. A list opened by its tab loads its own items (`loadSkillItems`) and stays empty until all of them are there.

Titles, headings and names are in the page's language. The site's own words exist in the app locales alone, so `skillKindWords.ts` holds the titles and headings in every skill-text language, with the names the game uses. The facts beside a name and everything in the panel but the names are in the site language, as on a hero's page. `itemTextParts` turns an item's text into the rows both its page and its popup show, and leaves out a level that repeats the one before it.

A copy of the site whose data pack holds no Honor Duel text has none of that mode's pages. Between seasons, when there are no phantimals, their tab and menu row go away and the address says that there are none.

### Skill text

Skill text comes from the data pack, one folder per language. `SKILL_LOCALES` is the one list of text languages, and the build stops while the pack lacks one's folder. The type check fails while a [skill note](#commentary-snippets) lacks its words in one of them.

Each hero's file, named by its slug, stores the localized name in `_hero.name` and entries for the hero's slots in `SLOT_ORDER`. A slot has a name `n`, descriptions `d` where `d[i]` is level i+1, and optional EX refinement tiers `r`. `SLOT_ORDER` also defines render order and the slots commentary can fill.

Files whose names start with an underscore hold shared language data: the terms file for panel labels, the glossary, every artifact's name and effects, and the [seasonal text](./SEASONAL.md) of charms and phantimals. `splitSkillDict` excludes them from hero dictionaries, and the pre-render route walk must exclude them too.

In the terms file, `ultimate` and `ex` prefix slot headings. The remaining fields are panel templates, with `{cooldown}`, `{initialCooldown}`, `{range}` and `{energy}` replaced by values:

```json
{
  "ultimate": "Ultimate",
  "ex": "Exclusive Equipment",
  "cooldown": "Cooldown: {cooldown}\nInitial Cooldown: {initialCooldown}",
  "range": "Range: {range}",
  "rangeGlobal": "Global",
  "initialEnergy": "Initial Energy: {energy}"
}
```

`hasSkillLocale` reads the English skill file names, without loading any language, to gate links and inspect gestures.

### Cooldowns and range

The data pack carries one language-independent file of skill numbers, which holds each slot's level-one values and only later changes, so a page listing every level can show a value chain. These are base values; changes from other skills remain in those skills' text.

Initial energy has a separate source: the hero data file's first `energy` number. The ultimate displays that base value, while tooltips and filters also count subsequent numbers added by skills.

### Loading languages

```
  npm run data ──▶ skill text in src/pack/
                            │
                            ▼
              one lazy chunk per language
                            │
                            ▼
                     loadSkillLocale ◀── route guard, modal,
                            │             search, App.vue
                            ▼
                 synchronous getters ──▶ SkillSections, search
```

For every language in `SKILL_LOCALES` that the pack holds, `npm run data` writes an index file that eagerly imports the language's folder into one lazy chunk. `loadSkillLocale` shares a promise per language and drops rejected promises for retry. `SkillSections` reads synchronously and takes heroes, terms, glossary and charms from one loaded language, falling back together to English if available.

`warmSkillPage` in `src/router/routes.ts` awaits the chunk before rendering a page of skill text, which is a route with `skillText` in its `meta`, and on the page of another kind its items too (`loadSkillItems`). Without it, vite-ssg's single pass would bake missing text and descriptions. It uses global `beforeResolve` because `beforeEnter` skips language switches that change only route parameters. A failed mid-session load hard-navigates to fresh HTML; an initial-load failure allows the reader's fallback or load-error message.

`useModalSkillLocale` keeps the previous text during a switch, ignores outdated load results and tries English on failure. Outside skill routes, `App.vue` warms `effectiveSkillLocale` after the initial route settles.

Pre-rendered pages of skill text preload the chunks they wait for: their language, and on an Honor Duel page the mode's catalog and text (`skillTextModules` in `vite.config.ts`). The build resolves them through `dist/.vite/ssr-manifest.json`, keyed by the module, such as the language's index file: filenames alone are ambiguous because a dependency can share a language prefix.

### Text and names

`src/utils/textHighlight.ts` defines the shared grammar: `[[value]]` highlights, `[[label|key]]` opens a tooltip with the key's [glossary](#glossary) description, its picture from the data pack's keyword pictures, or both, and `{atk}`-style tags render stat pills. Search, import validation and description extraction share its token parser. `SkillKeywordTooltip` delegates events from the reader's article because keyword spans come from `v-html`.

Chrome names live in `src/locales/character/<slug>.json`. English and Chinese are curated; a pack update fills in the Korean and Japanese ones, the game's own.

`heroDisplayName` falls back from `_hero.name` in the text locale to the curated English name, then the slug. Chrome names also serve as search aliases.

### Glossary

The game defines its stats and most of the keywords in its skill text, in every language. Those words come with the data pack, so nothing on the site restates them. Each language folder holds a `_glossary.json`:

```json
{
  "stats": [
    {
      "key": "crit-resist",
      "n": "Crit Resist",
      "d": "When receiving damage, the crit rate is calculated based on the difference between the attacker's Crit and the unit's Crit Resist."
    }
  ],
  "keywords": [
    { "key": "weakest", "d": "Living unit that currently has the lowest HP ratio." },
    {
      "key": "silence",
      "n": "Silenced",
      "d": "An abnormal status. Silenced units can only use normal attacks."
    },
    { "key": "symmetrical" }
  ]
}
```

| Field      | Meaning                                                                                                            |
| ---------- | ------------------------------------------------------------------------------------------------------------------ |
| `stats`    | One entry for each stat the game describes, in the game's order.                                                   |
| `keywords` | One entry for each general keyword of the game, in the game's order, whether or not any skill text uses it yet.    |
| `key`      | The term's fixed name. A keyword's is the key its tokens in skill text carry and the file name of its picture.     |
| `n`        | The game's name for the term in that language. Every stat has one; a keyword has one only where the game names it. |
| `d`        | The game's description in that language. A keyword the game explains with a picture alone has none.                |

The game leaves gaps: most keywords have no name of their own, a few have only a picture, and some words its skill text uses are defined nowhere. The site's own words fill these, one file per term in `src/locales/glossary/`, with a `name`, a `description` or both in each site language. A term's file may also hold a `note`, a line of the site's own for the languages that need one: the Glossary page shows it under the game's description, which stays as the game wrote it. A longer explanation of a term is a file per site language in `src/content/glossary/` named after the term's key. Its root is a `SkillRule` carrying its title, so it shows closed, and the Glossary page draws it under the description.

`src/lib/glossary.ts` lists every term once, under its group and in page order. `glossaryTerm` reads one term for a language: the pack's words first, the site's words for what the pack lacks, and the keyword picture of the same key. The Glossary page, `SkillKeywordTooltip` and the search all read terms through it, so a pop-up and the page never disagree. The site's words exist only in the site languages, so a pop-up in another text language shows what the game gives.

The Glossary page sets each group's terms in the skill page's columns. `glossaryColumns` cuts a group into the four parts from a rough line count of each term's words and picture, so the pre-rendered page splits as the browser does, a term keeps its column when another opens its longer explanation, and the earlier columns fill first when a search leaves fewer terms than columns.

`npm run data` stops the build when a listed term has no name, or neither a description nor a picture, in any site language. It prints a note for a pack term the list lacks, since that term shows in pop-ups but not on the page.

### Pages and meta

Links in the panel and in the Skills menu retain the text locale of the page they are on; elsewhere they use `effectiveSkillLocale`: the saved globe choice, else the chrome locale. The hero list has one address, `/skills`, which opens in that saved language. Picking a site language clears the globe preference and switches the URL of a page of skill text. A `?lang=` link sets only the chrome locale. Prefix and saved-language precedence are defined in [Pre-Rendering](./PRE_RENDERING.md#two-locale-axes).

`setupSkillContentMeta` and `setupSkillKindContentMeta` set page titles, Open Graph tags, canonical URLs and language alternates. They own `<html lang>` through a token so an older reader's unmount cannot clear a newer reader's language. Modals provide `ContentInModalKey` to leave the host page's head untouched.

Descriptions are extracted at build time from the first two paragraphs with the class `skill-level-desc` in the page's first article, then stripped and truncated at 150 characters. `SkillSections` and `SkillKindPage` must each remain the only `<article>` on their page, or this extraction can silently read the wrong content. A miss warns and retains the default description.

### Commentary snippets

Optional commentary is a pair of files in `src/content/skill/<slug>/`: a layout, `<HeroNameCamelCase>.vue`, and its words, a `.json` of the same name. A words file holds each text once, under a short name for what it says, with every text locale side by side. The languages of a text change together, so an edit that leaves one behind is easy to see, and a missing language or a misspelled name fails the type check (`useNoteWords`). `npm run notes` prints where a translation's numbers, names or bold opening words differ from the English. A pair of `**` round the opening words of a text makes them bold, drawn by `NoteText`; a text holds no other markup. A layout that shows only shared words has no words file. Notes show in the text locale, like the text beside them.

A layout's root is `SkillSnippets` and its named slots are the hero's skill slots. `SkillSections` renders the layout under each skill section with that section's slot named in `only`, so a note sits in the pre-rendered page beside the skill it explains. A long note is a `collapsed` `SkillSnippet`: it shows as its title alone and opens in place, and its text is in the page while closed. The skill route's guard warms the notes with the text (`src/utils/skillNotes.ts`); the popup fetches them when it opens. The build writes a page's description from the skill text alone, so commentary stays out of it. A skill with Honor Duel content also shows a link to the hero's part of the interactions page, in a note of its own ([Honor Duel](./HONOR_DUEL.md#the-interactions-page)).

What several notes share is in `src/content/rule/`. `shared.json` holds the titles and sentences that any layout can use by name beside its own. A longer explanation is a rule, a layout and words of its own whose root is a `SkillRule`; a note imports it and shows it as a closed part.

A note's words never come from `src/locales/`, which holds the site's own labels. A title that is also a mechanic tag is therefore in both places, and the two may differ, since one heads a text and the other labels a filter. The rule on symmetrical tiles repeats the Glossary's sentence, and those two must match, which `tests/unit/locales.test.ts` checks.

### Words in a note's translations

Names of heroes, skills, states and stats are always the game's own, read from the skill text of that language (`src/pack/text/skill/<lang>/`). When the game's text for a skill uses a word of its own, a note on that skill uses it too: Galahad's hold is 禁錮 in Traditional Chinese, although the state is 定身 elsewhere. Every other word is the one the existing notes use, so that the same thing has the same name on every page. A search of the words files for the English word shows its translations beside it.

The skill text has no words for these, so they are the site's choice in every language: tile numbers, rings, the 180° rotation, the drawings, the maps, the attacking and defending team, a teammate as apart from an ally, the frontline, the first action, the level of a skill, the Dimensional faction, and the artifact a team carries. Outside Chinese, Japanese and Korean, that artifact shares its word with the Honor Duel one, as in English.

In the languages beyond the site's, a skill name stands in quotation marks: 「…」 in Traditional Chinese, «…» in Russian and Spanish, « … » in French, „…“ in German, „…” in Polish, "…" in Portuguese, Turkish and Thai. In Italian, Indonesian and Vietnamese it stands without any. In a language that changes the ends of words, the skill name keeps its dictionary form («Первый удар» Сильвины).

A translation has to say what the English says by itself:

- Where a language has no plural, a text about any one of several tiles says so (任一格 in Traditional Chinese).
- The back of the formation is written out where the short word would mean behind that hero (в задних рядах построения in Russian).
- A pronoun that could mean two heroes gives way to the name (l'objectif de Ravian in French).
- Inalcanzable, the game's Spanish for a unit that can't be targeted, also means out of reach, so a note that depends on it adds (no se puede elegir como objetivo).
- The game's Vietnamese for frontmost and rearmost reads as in the nearest upper row and in the farthest back row, so the notes use words of their own (đứng trước cùng, đứng sau cùng).

### Search

`SkillSearchOverlay` mounts once at the app root and teleports after mount. It opens from the header, from the Search button that stands first among the filters of every list to look something up in (`SearchButton`; the Rosters list, which shows a player's own heroes, has none), and by its keyboard shortcut. Its select mode, which Who Would Win? uses, returns a hero to the opener and lists heroes alone; route changes close it so a handler cannot outlive its page. Hero results link to `/<hit locale>/skill/<slug>#<slot>` using reader section ids and the router's scroll behavior, and an item's to its place on its Skills page, `/<hit locale>/skills/<page>#<slug>`. With nothing typed it shows the reader's recent heroes, then the Skills pages and the Guide menu's pages.

The list sits under headings: whatever was found by name, heroes before the rest; Glossary terms; pages; phantimals; artifacts; heroes found in their skill text; and Honor Duel's items. The few come before the many, and Enter on a hero's name half typed still opens the hero.

`SearchFilterRow` narrows the list to one group and gives each group's number of results. It shows once two groups have some. The pick is kept while the search is open: a query its group has no result for shows everything, and the pick applies again to the next one that has. The field keeps the focus, so Up from the first result moves the keys to the row, Left and Right pick, and Down goes back.

`useSkillSearch` searches every loaded language, and the first non-empty query loads the missing chunks and re-runs as each arrives. Matching ignores case and the accents on Latin letters (`foldText`), so "degats" finds "dégâts", and takes the no-break space some game text joins words with for a plain one; other scripts are compared as they are. Hero names and their chrome aliases match from one character and work before any chunk loads; skill names, descriptions and charm text join from 3 characters (2 for Han, kana or Hangul). Each hit records the language it matched in and links there. Heroes found by name come first; the rest follow by their best match: the reading language, then the site's, then the others, and within a language the start of a word before the middle of one. A result opens the hero's skill page, so a hero with no skill text yet is left out. The hero picker's `matchCharacterNames` searches the same names without loading chunks and finds that hero too.

`useItemSearch` finds phantimals, artifacts and Honor Duel's items the same way, in every language, with one hit for each skill of an item. Their names match at the start of a word from two characters (one for Han, kana or Hangul), so that a letter or two of a hero's name does not bring them up, and their text from the same length as a hero's. It reads `skillItems`, the list the Skills pages show, so an artifact that is switched off is never found. Honor Duel's list, pictures and text load with the first search, and never for the hero picker.

`useGuideSearch` finds Glossary terms, the Skills pages and the Guide menu's pages by name in the site language, at the start of a word, from two characters (one for Han, kana or Hangul, where a query matches anywhere in a name). A page is also found by a whole word of its heading's name. `src/utils/skillsMenu.ts` and `src/utils/guideMenu.ts` list those pages for the search and the top bar's menus alike, and the second for the guide index too. A term links to its entry on the Glossary page.

## Mechanic tags

Mechanic tags say which skill level or charm tier carries which effect. Phantimals, artifacts and Honor Duel's units and items have them too, in the same form with places of their own ([Seasonal Content](./SEASONAL.md#phantimal-and-artifact-tags), [Honor Duel](./HONOR_DUEL.md#tags)). A hero's tags are hand-maintained in `src/data/character/<slug>.json`:

```jsonc
"tags": {
  "special-target": [{ "skill2": 1 }],
  "temp-buff": [{ "ultimate": 1, "mods": ["ally", "self"] }, { "skill3": 1, "mods": ["ally", "opening"] }],
  "debuff": [{ "ex": 1, "mods": ["eryndor", "global"] }]
}
```

`special-target` marks a skill that goes to a particular unit chosen by where units stand, which a board draws as an arrow, a highlighted unit or a badge on a unit. A test holds every hero with a drawn skill to it, both ways.

Each attachment describes one effect and pins exactly one `{ slot: level }` or `{ "charm": tier }`. Charm pins are not written in the hero file: they are joined at load time from the charm's own tags ([Seasonal Content](./SEASONAL.md#charms)). Separate effects on the same level need separate attachments. Optional `mods` are modifiers. A `TagPick` matches only when one attachment carries every requested modifier, so modifiers on unrelated effects cannot combine into a match.

A buff or a protection says who gets it: `self`, `ally`, or both on one attachment when the hero and an ally get the same effect. The modifiers for its reach (`single`, `aoe`, `global`) and for the heroes who share it describe what allies get, so a buff on the hero alone carries none of them. A stat debuff (`atk-down`) always comes with `debuff` on the same skill, which a test holds, so the small set of the menus finds it too.

`src/lib/mechanicTags.ts` lists every tag a data file may use, with its group on the Mechanics guide and the modifiers it may carry. A test holds every data file with tags to it. A tag's label is in `src/locales/app/<key>.json`, and one line on what it means, which the guide shows with a pick, in `src/locales/mechanic/<key>.json`. The list also says:

- `menu`: the tag is one of the small set that the filter menus, the Skills pages and the Guide page's tiles show. The Mechanics guide shows every tag, and a link can pick any. A menu lists a picked tag outside the set for as long as it is picked, so a list never looks filtered by nothing.
- `fixed`: the one modifier that every attachment of the tag carries. Its name includes it, "Ult (Opening)", and it has no second layer to choose from.
- `namesHeroes`: the tag is about the heroes among its modifiers, as `hero-synergy` is. They show on chips and skill headings, by name alone: "Hero Synergy (Silvina)".
- `reserved`: nothing has the tag yet, so it shows nowhere.
- `aliases`: other names the guide's search finds the tag by, besides its label in every site language.
- `gainsFromTags`: a synergy whose modifiers are the tags it gains from, as Haste under `buff-synergy`. Picked with one of them, it offers the heroes who give it.

A modifier is a key of one of three kinds, and `modifierKind` tells them apart by looking the key up. No file or link says which it is, so no two kinds may share a key:

| Kind | Reads as                 | Example                                    |
| ---- | ------------------------ | ------------------------------------------ |
| word | its label                | `opening` under `temp-buff`: "Opening"     |
| tag  | that tag's name          | `debuff` under `cleanse`: "Debuff"         |
| hero | a synergy with that hero | `orion` under `temp-buff`: "Orion Synergy" |

A hero modifier stays off the chips and skill headings, except under a tag with `namesHeroes`.

`tagVocabulary` collects the tags and modifiers in use. `loadTagVocabulary` gives those of the heroes, which hero lists and skill chips offer, and the Mechanics guide builds one with the items' as well. Shared rules live in `src/lib/tags.ts`, independent of the data loader. An item's places are read by their own function (`pickPlaces`), because `skill2` names another skill on a hero.

The skill page and the modal of a hero or an item show the chips of the small set, above and beside each skill, and a last dashed chip counts the other mechanics ("+12 more mechanics", or "4 mechanics" with no chip before it) and links to them on the Mechanics guide. With none left to count, it is named after the guide. A page that lists a whole kind links to the kind's tab there. A popup opened from a filtered list shows all of its text: only the guide opens one on what is picked there. The modal opened on the guide itself shows all the mechanics, those picked there first. On a phone it shows the picked ones alone, or the small set when none is picked, and the last chip unfolds the rest in place.

Active chips combine as any-of and show matching slots or charms in full. A tagged upgrade cannot stand alone because its text depends on earlier levels.

### The mechanic filter

Every list of heroes or items has the same filter by one mechanic (`CharacterFilterMechanics`), in two looks. As a menu it lists the mechanics with their modifiers. Expanded, it shows a chip for each mechanic of the small set, the same trigger folds it back and opens no list, and a last dashed chip counts the mechanics that have no chip and links to the Mechanics guide. The choice of look is one for the whole site (`stargazer.tags.expanded`), and a phone always has the menu.

`useListFilters` holds the filters of every list. A hero list has this one beside its faction and class icons. A list without heroes has it alone (`ItemFilterStrip`) and leaves out the energy filter. Who Would Win? and the team generator work with a set list of heroes and have no mechanic filter.

### The Mechanics guide

`GuideMechanicsView` shows two sides that answer each other. The list on the left has every mechanic by group, each with how many heroes and items a click on it brings up. Its order is by how many have a mechanic at all, so a row keeps its place whatever is picked, and the energy filter is the last row under Energy & Ultimate. The right side holds every hero, with phantimals, artifacts and Honor Duel's units and items (`mechanicItems`) below them. With a selection it holds the heroes and items that have any of the picks, each kind in one group per combination, with the group that has every pick first. A group's heading shows every pick, with a filled dot for one its heroes or items have and a hollow dot for one they lack. The skills that carry a pick show under the mouse.

The picks stand in a band under the search and filters, above both sides, each with what the mechanic means and its modifiers. The band stays in view while the page scrolls, up to 40% of the window: more picks than fit there scroll away from the first one on. On a phone it shows with the results alone and scrolls with them.

Tabs above the right side leave one kind: All, Heroes, Phantimals, Artifacts and Honor Duel, each with the number that has every pick and shown only while it has something. While a tab is open, the numbers in the list and on the modifiers count in it. The page opens on All unless a [link](#mechanic-links) names a tab, and the open tab stays when picks change. A tab opened by hand is not put in the address. A faction or class filter leaves out the items that have none, and the energy filter is for heroes alone.

A click on a hero or an item opens its card under its row, with the mechanics of each skill and the picks lit on them. `mechanicEntries.ts` reads both alike, so there is one card and one grid of icons. One card is open at a time. A press on a mechanic there picks it, or takes a lit one off, and the card stays open where it is on the screen for as long as its hero or item is in the results. A press in the list keeps the row in place instead, and the card moves with the icons. A second click on the icon, or the card's own button, closes it.

| Pressed or pointed at | The other side                                          |
| --------------------- | ------------------------------------------------------- |
| a mechanic            | keeps what has it; pointing at it only lights the icons |
| a hero or an item     | lights its mechanics, which its card lists              |

In the list, a pick is filled and the other mechanics of the hero or item have a dashed outline.

`useMechanicPicks` holds the selection, in the order it was made. A search finds mechanics, heroes and items: the mechanics it names narrow the list, and one that names only heroes or items leaves the list whole and shows those, without the tabs. Where a word starts both a mechanic's name and an item's ("heal", Healwind), the mechanic's heroes show with the item. A mechanic found by another name shows that name beside its own. On a phone one side shows at a time, with a button for each in the page's bar.

A click on an empty part of the list clears the picks, and one on an empty part of the filter row clears the faction and class.

### Initial energy filter

`src/lib/mechanics.ts` extends tag picks with an energy pick. It matches total initial energy strictly above the threshold, including skill contributions. Energy belongs to a hero rather than a skill level, so it contributes no modal chips.

`useEnergyValue` shares the threshold across hero lists and the Mechanics guide, in memory only, starting at 500 to match pre-rendered pages.

### Mechanic links

The `/skills` index replaces its query when the mechanic filter changes, making the current list shareable without adding Back steps. A hero opened from the filtered list leaves the list as it was. Faction and class filters are not serialized. `/skills` and the Mechanics guide accept one pick, and a hero's page and the page of another kind take a tag:

| Parameter | Example          | Holds                                                                    |
| --------- | ---------------- | ------------------------------------------------------------------------ |
| `tag`     | `debuff`         | A tag that a hero has, in the menus or not.                              |
| `mods`    | `eryndor,global` | Optional modifiers, comma-separated and sorted, each in use under `tag`. |
| `energy`  | `500`            | A whole hundred from 0 to 900, written as the plain number.              |

```
/skills?tag=debuff&mods=eryndor,global
/guide/mechanics?tag=temp-buff&mods=opening
/skills?energy=500
/guide/mechanics?energy=500
/en/skill/nara?tag=haste&mods=opening,self
/en/skills/artifacts?tag=haste
/en/skills/hd/equipment?tag=ult&mods=opening
```

On a hero's page and on the page of a kind, the pick is one of the chips at its top, and the page writes the chip that is on in the same way (`useChipLink`). The tag alone names the chip that stands for all of it, so `/en/skill/nara?tag=haste` opens on Haste (Opening, Self). An address holds one mechanic, so with two chips on it has none. A tag without a chip there, a modifier that is not part of the chip, and an energy value apply no filter. The chip stays on through a change of language. `#<name>` can follow the query while the chip leaves that skill or item on the page. None of this reaches the list in the panel, which has a filter of its own.

The guide also knows the tags and modifiers that only its items have, so `/guide/mechanics?tag=ult-dmg-up` picks one that `/skills` ignores.

The guide also takes a link to one hero or item, or to one tab, which the last chip on a skill page or popup uses:

| Part of the address | Example     | Holds                                                                                                            |
| ------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------- |
| fragment            | `#nara`     | A hero by the name in their skill page's link, or an item by the name in its own, as on the items' Skills pages. |
| `tab`               | `artifacts` | `heroes`, `phantimals`, `artifacts` or `honorDuel`.                                                              |

```
/guide/mechanics#nara
/guide/mechanics#gervan
/guide/mechanics?tab=artifacts
```

A hero or an item opens with nothing picked, first in its list with its card open and its mechanics lit, an item under the tab of its kind. A tag, a modifier or an energy value in the same link outranks both, and a hero or an item outranks a tab. A link that names nothing the guide knows opens it on All with nothing picked.

Unknown tags or modifiers, invalid energy values or spellings (`0500`), repeated parameters, or energy combined with tag parameters apply no filter. Silently narrowing or widening a malformed pick would misrepresent its author's selection. A combined entry writes its modifier (`?tag=ult&mods=opening`), and `?tag=ult` reads identically. Queries apply after mount because pre-rendered HTML has no query state.

## Stored preferences

Skill text, search and the mechanic filter keep these `localStorage` keys:

| Key                       | Example   | Holds                                                                                                                                                                               |
| ------------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `stargazer.skillLocale`   | `"ja"`    | The globe menu's text language, one of `SKILL_LOCALES`. Anything else follows the app language. Removed when a site language is picked.                                             |
| `stargazer.recentHeroes`  | see below | Recently viewed hero slugs, newest first, at most 5. Entries that are not strings are dropped.                                                                                      |
| `stargazer.tags.expanded` | `"0"`     | `"0"` while the lists show the mechanic filter as its menu, `"1"` while they show it as chips. Anything else, or no value, reads as chips. Phones use the menu without changing it. |

```json
["valen", "rowan", "athalia"]
```

## Related documentation

- [Grid](./GRID.md): boards, transactions and the synergy id band
- [Companions](./skills/COMPANION.md): companion spawning, links and capacity
- [Targeting](./skills/TARGETING.md): distance, ring and symmetry helpers
- [Seasonal Content](./SEASONAL.md): phantimal skills and seasonal artifact rules
- [Pre-Rendering](./PRE_RENDERING.md): the single render pass, language prefixes and the two locale axes
