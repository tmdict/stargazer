# Getting Started

## Setup

You need Node.js with npm, and Git.

```sh
git clone <repository-url>
cd stargazer
npm install
npm run dev
```

Then open http://localhost:5173.

The game's pictures, text and PvP data come from a data pack. Without it the app runs with plain portraits and no skill text, the tests that need it are skipped, and `npm run build` stops. To use one, copy `.env.example` to `.env.local` (gitignored) and set `DATA_PACK_DIR` to the pack's folder.

## Commands

```sh
npm run dev           # development server (SPA, hot reload)
npm run build         # type-check plus the pre-rendered production build
npm run build:ssg     # the pre-rendered build without the type-check
npm run build:spa     # type-check plus a plain SPA build, no pre-rendering
npm run preview       # serve the last build
npm run prep          # format, then check: run before committing
npm run check         # formatting, types, lint and tests side by side; changes no source file
npm run format        # Prettier over src/, docs/ and tests/
npm run lint          # ESLint (lint:fix to auto-fix)
npm run type-check    # vue-tsc
npm run test          # all tests (test:unit, test:it, test:watch)
npm run data          # copy the data pack into src/pack/ (dev, test and check run it first)
npm run data:pin      # record in data.lock the data pack version the build uses
npm run fits          # work out the team generator's fits, into the DATA_PACK_DIR folder
npm run notes         # list where a skill note's translations differ from its English
```

## Common tasks

### Adding a character

1. Add `src/data/character/<name>.json`.
2. Add the display names in `src/locales/character/<name>.json`, for `en`, `ja`, `ko` and `zh`.
3. When the data pack has the hero's portrait or skill text, run `npm run data:pin`.

The hero list finds the character by itself. Until the pack has a portrait or text, the build prints a note and the picker shows the name alone.

### Adding an arena map

Add `src/data/arena/<key>.json` with a `name`, the tile lists and an `id` no other map uses. Links carry the `id`, so it never changes while the map exists. The maps, buffs and effects of each of the game's modes are in `src/data/maps.json` ([its fields](/docs/architecture/SAVED_DATA.md#map-lists)). When a mode's maps change, check the import's replay reader against frames of the new ones.

### Adding a skill

Add `src/lib/skills/characters/<slug>.ts`, or `seasonal/` for a unit that rotates, and describe the in-game behavior in a comment above `registerSkill`. Start from a builder in `src/lib/skills/utils/` ([Skills](/docs/architecture/SKILLS.md)). If none fits, register a plain object and pair everything it draws with a removal. A skill that acts as the battle starts also needs a placement rule.

### Changing a unit's placement rule

A unit's placement rule is in `rules` in its data file, and `src/lib/types/rule.ts` explains each word a rule can use ([Placement](/docs/architecture/PLACEMENT.md)). After a change, run `npx vitest run tests/unit/rules.test.ts tests/unit/placement`. A new goal word or field also goes in the scorer (`src/lib/placement/score.ts`), with a unit test of its own. To see how a change moves real teams, run `tests/placement/engine.test.ts`, whose header lists its settings.

### Adding a skill note

A skill note is a layout, `src/content/skill/<slug>/<HeroNameCamelCase>.vue`, and a `.json` of the same name with its words in every skill text language. Start from another hero's note. On a board that shows which units a skill takes, dim the ones it passes over and outline the ones it takes.

Names of heroes, skills, states and stats are the game's own words in each language, and every other word is the one the other notes use. Two of the game's words mislead in a note: the Spanish `inalcanzable` also means out of reach, so add `(no se puede elegir como objetivo)` where that matters, and the Vietnamese for frontmost and rearmost reads as a row, so write `đứng trước cùng` and `đứng sau cùng`. Run `npm run notes` when the words are done, and look at each line it prints for them.

### Changing what a board allows

Placing, moving, swapping and removing are in `src/lib/characters/`. All but removing run inside `executeTransaction`, so a failed step undoes the earlier ones ([Grid](/docs/architecture/GRID.md#changing-a-board)).

## Documentation

The docs follow [the style guide](/docs/STYLE_GUIDE.md). A feature adds nothing to them.
