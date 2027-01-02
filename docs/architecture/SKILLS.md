# Skills

Units on a board have skills that point at other units, mark tiles or bring extra units along. The skill engine shows what each skill does for the formation on the board, and keeps that right while units are placed, moved, swapped and removed. It shows a formation, not a battle: nothing in it runs on a clock.

Two things make it hard. Two skills may mark the same tile, and one of them can leave while the other stays. And a skill that fails halfway must leave the board as it was.

## How it fits together

```
┌──────────────┐  place, move  ┌────────────────┐  looks up  ┌─────────────┐
│ Board        │──────────────▶│ SkillManager   │───────────▶│ Registry    │
│ one Grid and │               │ one per board: │            │ one skill   │
│ its units    │               │ active skills  │            │ per hero    │
└──────────────┘               │ and what each  │            └─────────────┘
       ▲                       │ one draws      │                   ▲
       │ arrows, tiles,        └───────┬────────┘                   │ registers
       │ lines, badges                 │                            │ itself
       └───────────────────────────────┘                     ┌──────┴──────┐
                                                             │ Skill files │
                                                             └─────────────┘
```

Each hero with a skill to show has one file in `src/lib/skills/`, which registers the skill when it loads. The phantimals of a season share one file, since they are replaced together. A skill is a small object with three moments: the unit arrives, the board changes, the unit leaves. Every board has its own `SkillManager`, which runs those moments for the units on it and holds what each skill draws.

## The life of a skill

Placing, moving and swapping a unit run inside a transaction, and the skill is one of its steps. When a skill fails to start, the transaction undoes the whole move, so a visitor never sees half of one. Removing a unit can't fail, so it needs no undo.

After any change to a board, every active skill works out its result again from the board as it stands. A skill therefore remembers nothing about how a formation came about, and the same formation always shows the same result, apart from where companions appear. One skill that fails during this does not stop the others.

What a skill holds belongs to one placed unit on one team. The same hero can stand on both sides, or twice on one side as a second copy, and the copies share the skill's code but never its state.

## Picking a target

The picks are shared functions in `src/lib/skills/utils/`: the nearest unit, the one at the front or back, a scan row by row, the mirrored tile, a spiral outward from a tile. A hero's file chooses one and says what to draw. A pick that only one hero uses stays in that hero's file, since each such pick would add an option that only one caller uses.

The board is never rotated for the enemy. Each pick is written once, from the ally side, and runs in the other direction for the enemy.

A pick must always give exactly one answer, so every order ends in a tie-break, which is the order of a team's units from front to back.

Some units can't be picked at the start of a battle. A skill that respects this runs its usual pick again without them, so the rule lives in one place and works with every pick. The board draws a faint arrow to the unit that was passed over, since an arrow that skips the obvious target would otherwise look like a mistake.

This is separate from [whom a unit attacks first](./GRID.md#whom-a-unit-attacks-first), which depends on walking distance and not on a skill.

## What a skill draws

| What the skill does       | What the board shows       |
| ------------------------- | -------------------------- |
| picks a unit further away | an arrow                   |
| picks a unit next to it   | that unit's tile, marked   |
| covers ground             | marked tiles or an outline |
| gives a unit a role       | a badge on the unit        |

Marks on tiles are counted: each tile remembers how many skills gave it each color. When a skill leaves, its count goes down and the color stays if another skill still uses it. Arrows, lines and badges belong to one skill, so they are simply replaced.

The placement engine reads the same results to know which tiles a skill acts on ([Placement](./PLACEMENT.md)). A change to what a skill draws can therefore change where the generator puts a hero.

## Companions

Some skills bring extra units. A companion exists only through its owner's skill: nothing else can place one, and removing either removes both. Its id is its owner's id plus a fixed step, so any code that meets a companion can tell whose it is without a lookup.

A companion takes a place on the team like any unit, so its owner's skill raises the team's size by as many as it brings. If the team has no free tile for them, the owner isn't placed either.

Companions appear on random free tiles. Anything that takes a unit off and puts it back, such as a swap or opening a link, saves their tiles first and restores them afterwards.

## Artifacts

An artifact can point at units too, but it is not a skill. It sits in a slot beside the board and has no tile, so there is no arriving or leaving to follow. Its arrows are worked out from the slot and the board whenever either changes, with the same picks.

## Code and data

How a skill picks its target is code, since it has to run on a visitor's own board. Facts about a skill, such as its range, are data, so a game update can change them without touching the code.

## Skill text

The words of each skill are a separate system that shares only the hero's name with the engine. They come with the game data in many languages, one file per language, loaded when a page or the search needs it. Nothing in the engine reads them, and editing a text never changes a board.
