# Grid

The grid is the board a formation stands on: a map of hexagonal tiles, the units on them, and the rules for placing, moving, swapping and removing units. Every page that shows a formation uses it.

Two things make it hard. Many kinds of unit share the tiles, from heroes to the extra units their skills bring, and each follows slightly different rules. And a page can show up to five boards, so some rules have to hold across boards as well as on one.

## How it fits together

```
┌──────────────────────────┐              ┌──────────────────────────┐
│ Pages and pickers        │              │ What draws a board       │
└────────────┬─────────────┘              └───────┬─────────────┬────┘
             │ picks, loads                       │ input       │ reads
             ▼                                    ▼             │
┌────────────────────────────────────────────────────────┐      │
│ The store of boards                                    │      │
│ which board is active, rules across boards,            │      │
│ moves from one board to another                        │      │
└───────────────────────────┬────────────────────────────┘      │
                            │ owns 1 to 5                       │
                            ▼                                   ▼
┌──────────────────────────────────────────────────────────────────────┐
│ A board                                                              │
│ its tiles and units, its skills, its map, its upgrade levels         │
└──────────┬────────────────────────┬────────────────────────┬─────────┘
           ▼                        ▼                        ▼
   placement rules               skills              whom a unit attacks
```

## Tiles and maps

A tile has two names. Its position is a cube coordinate, three numbers that always add up to zero, which makes distances, neighbors and rotation simple arithmetic. Its number is the one the game shows, which players use when they talk about a tile.

Every map is painted over the same fixed set of tiles. A map only says which tiles belong to which side and where the walls are, so a tile number means the same place on all of them.

## One slot, many kinds of unit

A tile holds at most one unit, and a unit is one number. The range the number falls in says what kind of unit it is: a hero, a placeholder, a companion, a phantimal, a friend-assist hero or an extra copy. A companion, an assist hero or a copy turns back into the hero or phantimal behind it by simple arithmetic.

The result is that most code never asks what kind of unit it has: targeting and walking distance read whatever stands on a tile. The placement rules do look closer, since the kinds differ in whether they take a place on the team, may appear twice, or may change sides, and so does the drawing of a portrait. The ranges are part of the link format ([Saved Data and Links](./SAVED_DATA.md#unit-ids)).

## Changing a board

A move can take several steps: clear a tile, place a unit, start its skill, bring its companions. Any of them can fail. Placing, moving and swapping therefore run as a transaction, a list of steps with a way to undo each one. At the first failure the steps already taken are undone in reverse, and the board is as it was. Removing a unit always works, so it needs no undo.

Skills take part in this as steps, and the board works them out again only once the whole change has succeeded ([Skills](./SKILLS.md)).

A move's team comes from the tile it ends on. Dragging a hero to the other half of the map is how a hero changes sides, with no separate action for it.

## Rules across boards

A hero appears once per team across the whole page, and so does an artifact. One board can't check that, so the store of boards does.

Moving a unit to another board is a removal from one and a placement on the other, and the first board is restored if the placement fails. The hero's upgrade levels travel with it. Levels belong to a hero on a side of a board, never to a tile, which is why they follow every move.

## Getting a unit onto a board

There are several ways to move a unit: drag it, tap it and tap a tile, pick it from a list, or use the keyboard. Touch screens have no drag, so every drag needs a tap that does the same.

A move from tile to tile and a new unit from a list each have one place that decides what they mean and carries them out, and both go by the same rules. The mark that shows whether a tile accepts the unit under the pointer asks the same question as the drop, so the two agree. One thing can still stop a move afterwards: a skill that finds no room for its companions, which undoes it.

What stands on the tile a drag started from, and on which side, is read again when the unit is dropped, so a board that changed during the drag can't be handed an old unit.

The board is drawn in layers. The tiles are vector shapes and the portraits are ordinary page elements above them, with an invisible layer that takes all input on the tiles. A portrait therefore hides its tile from the pointer, and while dragging the page finds the tile by position instead of waiting for the tile to report it.

## Turning and tilting the view

The engine has one orientation: allies at the low tile numbers, facing the high ones. All targeting relies on it. Showing the board from the other side, or tilted the way the game shows it, changes only the layout, the one object that turns a tile into a place on the screen. Tiles, portraits, arrows and clicks all go through it, so they stay together and no game rule knows which view is on.

Placing a saved team on the other side is a different thing. It changes the formation itself, by moving each unit to the tile opposite.

## Whom a unit attacks first

Each unit can show an arrow to the enemy it would go for as the battle starts: the one it needs the fewest steps to get in range of. The search walks outward from the unit one step at a time, around walls and other units, and stops at the first distance from which an enemy is in range. Range itself ignores walls. A few heroes choose in a way of their own.

A tie always resolves the same way. Among enemies already in range the nearest in a straight line wins. Any other tie goes to the one furthest back in its team. The rule depends on the side of the attacker, so the two halves of the board mirror each other.

Skills don't use this. Most of them pick by straight distance or by position ([Skills](./SKILLS.md#picking-a-target)).

## Two kinds of board

Honor Duel has rules the Arena does not: a hero can stand on a team more than once, and carries a tier and a piece of equipment in place of upgrades. It is the same board object with a different kind, and each rule that differs asks the kind. Each kind is stored separately, so working on one never touches the other.
