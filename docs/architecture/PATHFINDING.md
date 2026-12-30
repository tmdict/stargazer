# Pathfinding

Pathfinding answers one question for every unit on a board: which enemy would it attack first? The answer draws the attack arrows (`GridArrows`). The hard parts are resolving ties the same way every time and giving each kind of unit its own range.

`src/lib/pathfinding.ts` is pure and needs no `Grid`. It reads tiles through a `getTile` callback and caches nothing.

## Closest target

`closestTarget` asks how many moves a unit needs before some target is within its range. A target already in range costs zero moves. Otherwise a breadth-first search expands one move at a time, and the first level from which any target is within range wins. Every target reachable at that level stays a candidate for tie-breaking.

Two details decide the results:

- Walls and other units are walked around. A unit they box in still gets a target where it can.
- Range is plain hex distance, with no line of sight, so a ranged unit can reach over a wall.

A unit with range 1 therefore has to reach an adjacent tile, and one with a longer range stops at that distance. A few heroes choose their target in their own way.

## Tie-breaking

Between targets already in range, the nearest in a straight line wins. Any other tie goes to the one furthest back in its team's order (`placeInOrder`, `src/lib/grid.ts`), which is the higher hex id for an ally source and the lower for an enemy one. The preference depends on the source's team, so the same layout can resolve differently for the two sides, which mirrors the board's 180° symmetry.

The arrows show the start of a battle. They leave out protection, taunts, range from upgrades and whatever changes once units move.

## Ranges per unit

`getClosestTargetMap` takes a range map keyed by unit id, and a unit missing from it counts as melee. `buildUnitRanges` (`src/stores/gridContext.ts`) therefore gives every unit on the board an entry, taken from `unitRange` (`src/lib/characters/unitData.ts`), which also answers for companions, phantimals, synergy copies and Trial copies. Where a companion's or phantimal's range comes from is covered in [Companion Skills](./skills/COMPANION.md) and [Seasonal Content](./SEASONAL.md).

## Per-board maps

Each board computes two maps, ally to enemy and enemy to ally, as Vue computeds over its tiles and ranges. They recompute whenever a placement, tile state or map changes, so they cannot go stale.

## Skill targeting is separate

Skill targeting (`src/lib/skills/utils/distance.ts`) does not use these maps. Its furthest-unit picks break distance ties the other way round: the enemy nearer its own front wins, where an attack goes for the one nearer the back. See [Targeting Skills](./skills/TARGETING.md).

## Related documentation

- [Grid & Characters](./GRID.md): hex coordinates, tile states and the fixed board orientation
- [Targeting Skills](./skills/TARGETING.md): how skills pick their targets
