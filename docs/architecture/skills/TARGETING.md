# Targeting Skills

Targeting helpers pick the unit a skill's arrow or highlight points at. They run again on every grid change, so each one must give exactly one answer for a formation. The helpers live in `src/lib/skills/utils/`. Each reads a `SkillContext` and returns a target or `null`, and the builder decides what to draw. The area helpers below give the tiles and lines a skill draws instead.

## One board orientation

The engine never rotates the board ([Grid & Characters](../GRID.md#invert)). Ally hex ids rise toward the enemy side and enemy ids fall toward the ally side, and the enemy half is a 180° turn of the ally half. Every helper is therefore written once for the ally team and flips its scan direction for the enemy team.

Formation ends belong to the team being searched. The frontmost unit of an ally team is its highest id and of an enemy team its lowest, whoever is asking. That is why artifact targeting, which has no caster, can call the same code (`rearmostUnit`) and get the same answer a hero would.

Every sort key runs down to hex id, so a tie always has a written rule. The furthest-unit pick breaks equal distances by the caster's team: an ally caster prefers the lower id, an enemy caster the higher. Formation ends cannot tie, because ids are unique.

## Candidates

A team's candidates are every occupied tile of that team, companions, phantimals and placeholders included. A helper that targets the caster's own team drops the caster by id.

Two adjacent-tile picks look easy to merge but differ on purpose. `findAdjacentPriorityTarget` (Daimon, phantimal Spirit Marks) tries up to three neighbours toward the team's back or front: straight behind or ahead, then the side neighbour in the caster's row, then the other diagonal. Neighbours off the board drop out of the chain. `findUnitBehind` (Gunnar, Hugin, Thador, Ulmus) checks only the tile straight behind and ignores the diagonals even when they exist, and `findUnitInFront` (Shadewing, Tephesia) does the same with the tile straight ahead.

## Units a pick passes over

Some skills ask whether a unit can be picked and take the next one in their own order when it cannot. Such a skill has a `check`: the side it applies to, the protections it passes over, those it leaves for last, and whether it takes anyone when everyone is protected. `targetable(side)` is the usual one. A skill without a check takes its pick whatever protects it, because the game does.

A pick is never rewritten for this. `pickChecked` (`utils/check.ts`) asks the same search again on a board without the units ruled out, so every ordering above works with a check.

`opensWith` in the skill lookups says which units are protected. A board counts only what stands before any unit acts, since that holds whichever side attacks. Most protections keep off the other team alone, and some a unit's own team as well. One that depends on a pick must not be a protection that same pick asks about: the two would ask each other without end.

`passedOver` on the target info holds the units the pick came to first. They stay out of `metadata.arrows`, which the placement engine counts as units the skill reaches.

## Row scans

The only row that matters on this board is the diagonal row, `q - r` (`Hex.getDiagonal`). Hex ids increase along a row from a team's back to its front. `ScanDirection` names one end of the scanned team's axis (`FRONTMOST` or `REARMOST`), and each helper resolves it per team.

`rowScanOrder` lists the candidates in the order a scan reaches them: by distance from the caster, then by diagonal row in `rowDirection`, then by hex id in `withinRowDirection`. `rowScan` takes the first, and a skill that picks several takes as many as it needs from the list (Saida's first two). The within-row direction defaults to the row direction. When the two agree, the order inside each distance ring is a plain id sort, because ids follow the rows. Only a mixed pair needs the explicit row tier. `maxDistance: 1` limits the scan to the six neighbours, and `filter` keeps candidates whose id passes a predicate.

|                   | within: `REARMOST` (lower id) | within: `FRONTMOST` (higher id)   |
| ----------------- | ----------------------------- | --------------------------------- |
| rows: `REARMOST`  | Faramor, Cassadee, Galahad    | Himmel's Mage and Support, Niru   |
| rows: `FRONTMOST` | Saida, Himmel's Tank          | Aliceth fallback, Grezhul, Hepler |

`searchByRow` (Aliceth, Alna) looks only at the caster's own diagonal row, closest first, with ties going to the searched team's frontmost unit. Aliceth falls back to `rowScan` with `FRONTMOST` rows. Her own row is always empty when the fallback runs, so the fallback needs no exclusion.

## Mirror and spiral

`getSymmetricalHexId` swaps q and r, which reflects a hex across the board's middle diagonal and keeps `q + r + s = 0`. It returns `undefined` when the mirror falls off the grid, and a hex on the middle diagonal mirrors to itself.

`spiralSearchFromTile` (Silvina, Nara) walks rings outward from a centre hex. Both teams walk a ring clockwise, an ally caster from its top-right tile and an enemy caster from its bottom-left tile. It never examines the centre tile, so callers test the mirror tile first and reach the spiral only when it holds no enemy.

Aneva measures from the same mirror tile without a spiral: she takes the enemy unit at the smallest hex distance from it, and of units equally close the rearmost of the searched team, its highest hex id on the enemy team and its lowest on the ally team.

`mirrorArea` (Evie, Sherlock Holmes) draws on the mirror tile and its six neighbours: a border on those in the opposing team's zone, whether or not a unit stands there, and a dashed border on those in neither team's zone. Only the tiles with a solid border count as the tiles the skill marks, so a formation rule reads the opposing side alone.

## Lanes

A lane is the line of hexes sharing one `s`, which runs straight from one team's side to the other's, and the game's skill text calls it a column. Hex ids rise along a lane from the ally team's back to the enemy team's, so the rearmost unit of a team in a lane is the same end as on the whole board. `laneBandTiles` and `laneBandEdges` (`utils/line.ts`) give the tiles and the two boundary lines of a lane with the lanes within a width of it: Zandrok's band of five lanes and Estrilda's single lane.

Thane duels the rearmost enemy unit in his own lane, then in the lane to his left, then in the lane to his right, and draws an arrow to each. A lane's `s` rises to the left of an ally unit facing the enemy side, and the enemy team faces the other way. His three lanes are his skill's zone ([Skills](../SKILLS.md#paint-channels-and-lines)).

## Rules kept in character files

The shared helpers cover orderings that run one way along a team's axis. A rule that alternates direction, depends on another tile or chains stages stays in its character file, since each would add an option to `rowScan` that only one caller uses. Reinier accepts an adjacent ally only when that ally's mirror holds an enemy, Aliceth combines a same-row search with a furthest-enemy pick, and Lorsan needs two enemies, so when all are equally far the rearmost stands in for the nearest.

## Drawing the result

A pick that can only be a unit next to the hero highlights that unit's tile, since an arrow between neighbours is too short to read and another arrow can hide it. A pick that can be further away draws an arrow. Two kinds of pick are drawn otherwise: Reinier highlights both tiles of the pair he swaps, and a pick that says what each unit is for puts a badge on it (Himmel's three classes, a Spirit Mark).

`createTargetingSkill` runs the pick on activate and on every update, stores a hit with `setSkillTarget`, and clears a miss. With `arrowType` set, the factory draws one arrow from caster to target, and a hit needs a concrete `targetHexId` or a unit passed over. With it omitted, the skill fills `metadata.arrows` itself (Ravion's two rearmost allies, Saida's two nearest, Aliceth's ally and enemy, Thane's three duels, Lorsan's nearest and farthest enemy). `createTileHighlightSkill` paints the target tile instead and unpaints the previous target before repainting.

A faint dashed arrow in the skill's own color points at each unit passed over, so that an arrow that skips the rearmost ally does not read as a wrong pick. When nobody else is left to pick, the dashed arrow is the only one.

## Related documentation

- [Skills](../SKILLS.md): builders, the skill registry and artifact targeting
- [Pathfinding](../PATHFINDING.md): the closest-enemy search behind attack arrows
- [Grid & Characters](../GRID.md): hex coordinates and unit ids
