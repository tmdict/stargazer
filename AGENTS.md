# PROJECT GUIDELINES

## DEVELOPMENT STANDARDS

- Prioritize simplicity and readability
- Use TypeScript with proper types (avoid `any` types)
- Refactor repeated functionality (DRY principle)
- Use functional and stateless approaches when possible
- Test changes: `npm run lint` and `npm run type-check`
- The docs explain how the main parts of the site are designed. A feature, a fix or a changed detail adds nothing to them, however large: what a later reader has to know goes in a comment beside the code. A doc changes only when a main part starts to work in a different way, and then the sentence that is no longer true is rewritten ([Style Guide](./docs/STYLE_GUIDE.md))
- Content text (popups, skill page, Help) uses the text roles in `src/styles/content.css` (plain `h1`/`h2`/`h3`/`p`/`li` inside `.content`, plus `.reading-secondary` and `.reading-meta`) instead of setting its own size, line height or color; detailed tooltips use `TooltipCard`
- Korean text written for the site calls a place on the map 타일 (빈 타일, 44번 타일, 타일 번호) and uses 칸 only to count tiles or measure distance (인접한 6칸, 2칸 이내); imported game text is kept word for word
- Japanese text written for the site calls a place on the map マス and counts tiles and distance in マス too (空きマス, 隣接する6マス, 2マス以内), and writes a numbered tile as N番マス (44番マス); game terms are the game's own Japanese, never a transliteration of the English; imported game text is kept word for word
- A skill note's words change in all its languages together. A reviewer writes each changed translation back in English without looking at the original, then compares the two sentence by sentence: left and right, lowest and highest, ally and enemy, a dropped "not", numbers
- A control that must match another shares its definition, never a copy of its values: the same component first, else a token in `src/styles/variables.css`, else a shared class in `src/styles/` for a look that spans unrelated markup. A new dropdown is a `DropdownSelect` (custom menu content in its default slot, every row a `DropdownRow`) instead of its own trigger, panel and rows; a two-step confirm button's label is a `ConfirmLabel` and its armed state the `confirm-armed` class (ring and pulse) over its own danger fill, while a low-key text link only turns red; a hero picker is sorted with `compareCharacters`
- A page's buttons, menus and pickers each sit in a `PageControlsItem` that names their place on a phone, inside a `PageControls`; a page never lays out its own phone toolbar. A new one is a `ControlButton`, a `ChoicePicker` for one choice among several, or a `DropdownSelect`. `src/composables/usePageControls.ts` says what goes in which place. The Formation engine rules page, a text with a single button, is the one that lays out its own
- A list of icons, map pictures or chips of one width takes the `fill-grid` class and sets `--cell-min` and its `gap`; it never writes its own `auto-fill` columns, wraps fixed-width cells, or sizes its icons for one screen width. In a wider cell a hero icon grows by a fifth at most, and so does a map's picture above 768px; at 768px and under the maps stand two to a row and the picture fills its card. An icon with its name under it keeps its size. Three kinds of list keep columns of their own: a popup that opens beside what it fills, chips of different widths, and the map editor's brushes
- A colour that differs between the light and dark looks is a token in `src/styles/variables.css`, with its light value on `:root` and its dark value under `[data-theme='dark']`. A colour written directly in a component has to read correctly in both looks
- A page area that stays dark in both looks and draws surfaces of its own (panels, fields, buttons), such as a tool page's content, carries `data-theme="dark"` together with the `dark-content` class, so that its surfaces follow the site's look; text and marks on a surface that is already dark take `data-theme="dark"` alone
- A page's wrapper is its `main`, whose side margin and top and bottom padding come from `--page-inset`, `--page-pad-top` and `--page-pad-bottom`; a tool page adds `tool-page`. Every panel on a page, the bottom sheet included, is a `page-panel`, which is dark in both looks, or a `page-panel` plus `page-panel-primary` for one in the site's own background colour; it draws only the frame (border, corners and shadow, with no border or shadow at 768px and under, where the bottom sheet keeps its own shadow and top corners), and its padding belongs to what is inside it. At 480px and under a page has no side margin, so its panels reach the screen edges, and text that sits on the page background carries `page-text` to keep a margin. These classes are in `src/styles/page.css`, and a page title is a `reading-title` in `src/styles/content.css`, which a guide page gets from `GuideHead` (Hero Lists, with a link back above its title and an introduction below, has its own header); a page never sets its own wrapper margins, panel frame or heading rule. The site footer follows every page's `main`, and a page with a bottom sheet adds `sheet-page` to its `main`, which keeps the footer clear of the sheet and fixes the page's bar to the bottom of a phone's screen, and it gives a `BottomSheet` that stands on a bar `over-bar`
- A popup, menu or note that is dark in both looks takes one of three shared looks, never a background of its own. Something opened and worked in is glass: a window is a `BaseModal`, a picker a `SelectionPopup`, and anything else takes the `glass-panel` class, in `src/styles/content.css`. A tooltip is a `TooltipPopup`. A menu or short message that sits on top of other content has the solid `--float-dark-background`. The skill search popup keeps its own colours, and so do the small drawings in Help that stand for a popup
- Team colours: ally is `--color-ally` (teal) and enemy `--color-enemy` (red) everywhere, and a colour that script sets on an SVG attribute takes the same values from `TEAM_COLORS`; board tiles keep their own lighter fills. In the dark look the frame round a unit on a preview board uses `--unit-frame-ally` or `--unit-frame-enemy`, lighter shades of the team colours that stay readable on dark surfaces. The screenshot import is the one exception: what mirrors the game's screens and its screenshot cards (a map's winner, the team a formation shows) use the game's result colours, `--import-ally` (orange) and `--import-enemy` (blue), while everything that marks a side on a board, from the tiles, lists and badges of placing units to its "As placed" boards, uses the app's colours
- What acts as a button without being one has the button role, a place in the Tab order and `clickOnKey`. A window, popup or menu closes through `useOverlay`, which keeps Escape to the one on top. The mark for what holds the focus goes on `:focus-visible`, so a mouse press leaves none
- A text field (`input`, `textarea`, `select`) sets `font-size: max(<its size>, var(--field-min-font-size))`: iOS zooms the page when a field under 16px gains focus, and the token is that floor on touch screens

### Data Contracts

Any new or changed data contract requires the owner's explicit approval before it is implemented, however small. This covers localStorage keys and every field or shape inside a stored value, export and import file formats, share-link formats, and the field names of `src/data/grid.json`, `maps.json` and `upgrades.json` and of the placement review's `landings.json`. A version field, a backup key or a default field counts. Present the exact keys and field-by-field shapes for approval, then describe each one, with a complete example, in [Saved Data and Links](./docs/architecture/SAVED_DATA.md), and list a new key in its table, in the same change. A data pack file's format is a data contract too, and a change to it needs the owner's approval, but the data pack is private: no doc, comment, test title or script output here describes a pack file, gives an example of one or shows an entry from one. They say only what the app does with it, and an example or a test uses made-up names and numbers.

An existing key, field or bit keeps its meaning and its place: a change never moves it, inverts it, retires it or leaves it unused. A new default that should reach browsers with stored settings is a one-time step recorded in `stargazer.flags`, removed after a few days. A request for approval shows the format before and after, and says in plain words what a browser's stored data reads as afterwards.

### Outside Content

The game's pictures, text and PvP files come from the data pack. Code, comments, docs, tests, script output and commit messages describe only what the app does with them.

### Comments

Add a comment only when the code can't tell the story itself: a non-obvious mechanic, something that looks wrong but is intentional, a cross-file contract, or a real gotcha. If a competent reader could already know it from the code, omit it.

- Navigation aids are welcome: a short file-level header (overall purpose/architecture), and section markers that group related code.
- Don't narrate what the code already shows: a name, a type, what the CSS/markup renders, or what a line or branch plainly computes.
- Lead with the _why_, not the _what_, so a later edit doesn't undo the decision and reintroduce a bug. A comment that opens by restating the mechanism is still narration even with a reason tacked on: `// adds a unit, so it needs capacity` over a `canPlaceCharacterOnTeam(...)` call says nothing the call doesn't. Give the reason or the non-obvious constraint instead, and if a line or branch is self-evident, leave it bare.
- One comment per idea, not per branch: when branches share a rule or only one case is subtle, write a single comment for that rule or case instead of tagging each branch.
- Keep comments concise, neutral, and current-state: no editorializing, and no past-state or migration notes ("now", "previously", "replaces", "hoisted from", etc.).

### Commit Messages

- Keep them short: an imperative subject line that says what changed for someone using the site. Add a body only when the subject can't stand alone, and keep it to what changed.
- No attribution or tool metadata: omit Co-Authored-By trailers, AI session links, and similar boilerplate.

## DOCUMENTATION

This is the one index of the project docs.

- [Getting Started](./docs/CONTRIBUTING.md) - Setup, commands, common tasks
- [Architecture](./docs/ARCHITECTURE.md) - The layers, the board object, how a tap reaches the screen, where things are kept
- [Style Guide](./docs/STYLE_GUIDE.md) - What belongs in these docs and how to write them

One doc per main part:

- [Grid](./docs/architecture/GRID.md) - Tiles, units, changing a board, input, views, whom a unit attacks first
- [Skills](./docs/architecture/SKILLS.md) - How a skill runs on a board, picks a target and brings companions
- [Placement](./docs/architecture/PLACEMENT.md) - How the best formation for a team on a map is found
- [Teams](./docs/architecture/TEAMS.md) - How a team reaches the boards and is kept, rosters, Drive sync
- [Screenshot Import](./docs/architecture/IMPORT.md) - How screenshots are read and turned into teams
- [Building the Site](./docs/architecture/BUILD.md) - Pre-rendered pages, the data pack, seasons, languages, deploys

For looking things up:

- [Saved Data and Links](./docs/architecture/SAVED_DATA.md) - The exact shape of every stored value, link and file

## BUILD COMMANDS

- `npm run dev` - Development server
- `npm run build` - Production build
- `npm run type-check` - TypeScript validation
- `npm run format` - Code formatting

## Vue Components Best Practices

- Name files consistently using PascalCase (`UserProfile.vue`)
- ALWAYS use PascalCase for component names in source code
- Compose names from the most general to the most specific: `SearchButtonClear.vue` not `ClearSearchButton.vue`
- ALWAYS define props with `defineProps<{ propOne: number }>()` and TypeScript types, WITHOUT `const props =`
- Use `const props =` ONLY if props are used in the script block
- Destructure props to declare default values
- ALWAYS define emits with `const emit = defineEmits<{ eventName: [argOne: type]; otherEvent: [] }>()` for type safety
- ALWAYS use camelCase in JS for props and emits, even if they are kebab-case in templates
- ALWAYS use kebab-case in templates for props and emits
- ALWAYS use the prop shorthand if possible: `<MyComponent :count />` instead of `<MyComponent :count="count" />` (value has the same name as the prop)
- ALWAYS use the `#` shorthand on a slot template: `<template #header>`, not `<template v-slot:header>`
- Pass content for a component's default slot alone directly between its tags, without a `<template #default>`; slot props go on the component's own tag as `v-slot="{ segment }"`
- When a component also gets a named slot, give each slot its own `<template>`, the default one as `<template #default>`
- ALWAYS use `defineModel<type>({ required, get, set, default })` to define allowed v-model bindings in components. This avoids defining `modelValue` prop and `update:modelValue` event manually

## Import Ordering Convention

Imports are automatically sorted by Prettier using @ianvs/prettier-plugin-sort-imports.

### Order Groups (top to bottom)

1. **Vue framework** - `vue`, `vue-router`, `pinia`, `@vue/*` packages
2. **Third-party & Node modules** - All other external dependencies and Node built-ins
3. **Local imports** - `@/` paths, parent (`../`), and sibling (`./`) imports
4. **Style imports** - CSS/SCSS files

### Rules

- **Blank lines** between groups 2→3 and 3→4
- **Alphabetical order** within each group
- Type imports are mixed with regular imports

# important-instruction-reminders

Do what has been asked; nothing more, nothing less.
NEVER create files unless they're absolutely necessary for achieving your goal.
