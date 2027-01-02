# Architecture

Stargazer is an AFK Journey arena planner. A visitor puts heroes on the game's maps and sees what their skills do from there, then keeps the team or sends it to someone as a link. It is a static website built with Vue 3, TypeScript, Pinia and vite-ssg, and it has no server of its own: the work happens in the visitor's browser, and what they make is stored there.

Two ideas organize the code. The game's rules live apart from the page, so the same rules run on a board, in a background worker and in a test. And each board is one self-contained object, so a page with one board and a page with five share all of their board code.

## Layers

```
┌────────────────────────────────────────────────────────────┐
│ Pages and components    src/views/  src/components/        │
│                         src/content/                       │
└─────────────┬────────────────────────────────┬─────────────┘
              ▼                                ▼
┌───────────────────────────┐    ┌───────────────────────────┐
│ Composables               │    │ Stores                    │
│ src/composables/          │───▶│ src/stores/               │
│ gestures, page behavior,  │    │ the boards, saved teams,  │
│ talking to workers        │    │ rosters, language         │
└─────────────┬─────────────┘    └─────────────┬─────────────┘
              ▼                                ▼
┌────────────────────────────────────────────────────────────┐
│ Game rules    src/lib/          ◀───  Utilities            │
│ grid, characters, skills,             src/utils/           │
│ placement, teams, import                                   │
└────────────────────────────────────────────────────────────┘
```

Arrows show who uses whom, apart from a few small helpers. The layer that matters most is the bottom one: `src/lib/` imports no Vue, no store and no component. That is what lets heavy work, such as the team generator, the shop calculator and the screenshot reader, run in a worker while the page stays responsive. On a page, only composables start workers and talk to them.

## One board, one object

A board holds everything about itself: its map, its units, its artifacts, its upgrade levels, what its skills draw and the operations that change it. The components that draw a board ask for the board they stand on and read everything from it.

One store owns the boards. It knows how many there are and which one is active, and it applies the rules that no single board can check, such as a hero appearing once per team across the whole page. The Arena has one board and its code never names it: it always means the active one. [Grid](./architecture/GRID.md) covers both.

## From a tap to the screen

```
  tap, click, drag or key press
             │
             ▼
  the board's input layer ──▶ one place decides what it means
             │
             ▼
  game rules: check, then change the board (every step or none)
             │
             ▼
  every skill on the board works out its result again
             │
             ▼
  the board's layers redraw, and the page saves
```

Everything on a board flows in this one direction. Nothing draws an arrow or a badge directly: a component changes the formation, and what is on screen is worked out from it. A formation that arrives from a link, a saved team or a screenshot is placed by the same rules as one built by hand.

## Where things are kept

What a visitor makes is stored in their browser, and only there, unless they share a link, export a file or connect their own Google Drive. A link and a saved team have opposite needs. A link has to be short and may stop working one day, while a saved team has to survive every update of the site. They therefore use two different formats, and [Saved Data and Links](./architecture/SAVED_DATA.md) describes both, along with everything else the site stores.

Anything read back is checked before it is used. What can't be read falls back to a default, and one unreadable saved team is dropped while the rest still load.

## Where the content comes from

The code holds the rules that run on a board. The game's pictures, its text and its PvP data come from outside, in a data pack that is added when the site is built ([Building the Site](./architecture/BUILD.md)).

Text the site writes itself is in this repository: page text in `src/content/`, labels in `src/locales/`.

## Two languages on one page

The site has a language for its own words, such as buttons and menus, and another for the game's skill text, because the game's text exists in many more languages than the site does. A visitor can read skills in French inside an English site. Every piece of text says which language it is in, and fonts, line breaking and screen readers follow from that alone.

## One set of controls for every screen

A page writes each of its buttons and menus once, where a wide screen wants it, and names the kind of control it is: the thing being worked on, a setting, the main action, something that deletes. On a phone a shared component puts each kind in the same place on every page. Only the phone layout is shared, because wide layouts differ from page to page for good reasons: one has its controls in a dock, another in a column beside a board.

Colors work the same way. Components name what a color is for, and the light and dark looks each give that name a value.

The working rules for both are in [AGENTS.md](../AGENTS.md).
