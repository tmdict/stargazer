# Grid & Characters

The grid engine holds the hex boards, the units on them, and the rules for placing, moving, swapping and removing units. Every board is a `GridContext` (a `Grid` plus its own `SkillManager`). The `useGrids` store owns the boards and the rules that span them, and `src/lib/characters/` changes a grid through transactions that keep tile state and skill state in step.

Two things make it hard. Many kinds of unit share one tile slot (heroes, placeholders, companions, phantimals, friend-assist copies), each with slightly different rules. And a page can show up to five boards, so uniqueness, drops and upgrade levels have to hold across boards as well as within one.

## How it fits together

```
┌──────────────────────────┐              ┌──────────────────────────┐
│ Pages, pickers           │              │ Grid components          │
│ (Arena, Teams, Share)    │              │ (one set per board)      │
└────────────┬─────────────┘              └───────┬─────────────┬────┘
             │                                    │             │
             │ picks, restores                    │ drops       │ inject
             ▼                                    ▼             │
┌────────────────────────────────────────────────────────┐      │
│ useGrids                                               │      │
│ boards, active board, display flags, format,           │      │
│ page-wide uniqueness, cross-board transfers            │      │
└───────────────────────────┬────────────────────────────┘      │
                            │ owns 1 to 5                       │
                            ▼                                   ▼
┌──────────────────────────────────────────────────────────────────────┐
│ GridContext (one per board)                                          │
│ Grid, SkillManager, map, artifacts, upgrade attrs,                   │
│ layout, crop, closest-target maps, place, move, swap                 │
└──────────┬────────────────────────┬────────────────────────┬─────────┘
           ▼                        ▼                        ▼
┌────────────────────┐   ┌────────────────────┐   ┌────────────────────┐
│ lib/characters     │   │ lib/skills         │   │ lib/pathfinding    │
│ placement rules,   │   │ SkillManager,      │   │ closest-target     │
│ transactions       │   │ companion skills   │   │ search             │
└────────────────────┘   └────────────────────┘   └────────────────────┘
```

Every hex is a cube coordinate `(q, r, s)` with `q + r + s = 0`, which the `Hex` constructor enforces. The game's tile number is a separate id. Every map paints its tile states over the same fixed preset (`FULL_GRID`, whose rows are in `src/data/grid.json`), so all maps share one hex id space.

A tile (`GridTile`) has its `characterId`, `team` and `order` fields from the moment it is made, undefined while it is empty, and emptying a tile sets them back to undefined instead of deleting them. JavaScript engines read objects whose fields come and go on a slow path, and every skill update reads the board's tiles.

## Boards

`createGridContext` (`src/stores/gridContext.ts`) builds a board. Its computeds and phantimal watcher run in a detached effect scope, and `dispose()` stops it so a rebuilt board leaks no watchers. Hex size and the display flags come from `useGrids`, because every board renders at one size with one set of flags. `switchMap` assigns a fresh `Grid` over the reactive proxy so its identity survives, then resets and re-attaches the `SkillManager` and drops every upgrade record.

Placement operations refresh skill results themselves. Raw tile edits and companion settling do not, so their callers refresh once at the end.

`useGrids` (`src/stores/grids.ts`) always holds at least one board. `setGridCount` disposes and rebuilds the boards, clamped to `MAX_GRID_COUNT` (5) so a crafted link cannot build arbitrary boards. Single-board code such as the Arena reads the active board through thin adapter stores (`grid.ts`, `character.ts` and the others) and never learns how many boards exist. `GridContainer` provides its context through a forwarding `Proxy`, because on the Arena the active board is replaced whenever boards are rebuilt, and descendants must read the live board instead of a disposed one.

The Teams page decides how many boards exist and restores them ([Teams](./TEAMS.md)).

## Rules across boards

A hero is unique per team across all boards, and so is an artifact. Placeholders, companions and phantimals are exempt. A bulk restore validates one board at a time, so `dedupeCharacters` repairs uniqueness afterwards by keeping each hero's first placement in board order.

Every pick (click, tap, popup, drag gate) goes through `resolvePick`, which combines the engine's resolver with page-wide uniqueness, so hover cues and drops cannot disagree. Clicks, taps and the popup place through `placePick`, and a drag from the picker through `routeDrop`. Both then give the hero the active roster's levels, the one place a roster touches a board ([Teams](./TEAMS.md)). A drop that stays on one board runs the board's own `handleDrop`. A drop across boards is a remove on one board plus a place on the other, and restores the original if the place fails. Drop payloads carry only source coordinates, and ids and teams are read from the live cells at drop time. Drag gestures and drop routing are covered in [Drag & Drop](./DRAG_AND_DROP.md).

Upgrade records follow their hero through cross-board moves and swaps, back to the source when a move rolls back. The Load menu, the board swap (`swapBoards`) and a map change all place through `placeSide`: a unit keeps its own tile where the board gives that tile to its team, and takes a random free tile otherwise.

The Format menu holds two switches, shown on the Arena and in the Teams page's 1 v 1 mode. Neither is serialized or stored.

- **Synergy** (friend assist): `deriveSynergy` re-reads it from the boards after every restore, and turning it off removes every synergy unit from every board, so the box always matches the boards.
- **Non-Seasonal**: turning it on removes each team's phantimal and seasonal artifact (`setNonSeasonal`), and while it is on the board refuses both. Content that arrives from a link, a loaded team or an import turns it off first when it holds seasonal content (`admitSeasonal`), and so does every rebuild of the boards.

## Unit ids

Every unit on a tile is one `characterId`, and the id range it falls in says what kind of unit it is:

| Ids             | Unit                                                                                      | Link section    |
| --------------- | ----------------------------------------------------------------------------------------- | --------------- |
| 1–6999          | heroes                                                                                    | `c`, raw id     |
| 7000–8999       | Honor Duel creatures, which stand on a board as Trial copies only                         | none            |
| 9000–9999       | placeholders, one per faction                                                             | `c`, raw id     |
| 10000–99999     | hero companions, `N × 10000 + hero`                                                       | `c`, raw id     |
| 100000–199999   | phantimal `100000 + L`, its companions `100000 + N × 10000 + L`                           | `s`, band-local |
| 200000–299999   | synergy hero `200000 + hero`, its companions `200000 + N × 10000 + hero`                  | `y`, band-local |
| 300000–1299999  | Trial copy `k` of a unit `300000 + (k − 1) × 100000 + unit`, its companions `+ N × 10000` | none            |
| 1300000–2299999 | a pick of a Trial unit `1300000 + tier × 100000 + unit`, which never stands on a board    | none            |

The phantimal and synergy ranges repeat the hero layout above an offset, so companion arithmetic works unchanged in all three. Two helpers strip the offset, for different readers. `companionLocalId` (`src/lib/characters/phantimal.ts`) strips the phantimal, synergy or Trial offset, and the companion predicate `isCompanionId` classifies its result. `decomposeUnitId` (`unitBand.ts`) strips the synergy and Trial offsets only, and the skill registry and `toBaseHeroId` use it. The registry must not strip the phantimal offset, or phantimal 5 would run hero 5's skill.

A Trial unit is an Honor Duel unit that may repeat on a team, a hero or a creature that a Trial Card brings ([Honor Duel](./HONOR_DUEL.md#what-a-unit-carries)), so each copy on a board takes a range of its own (`src/lib/characters/trial.ts`): ten ranges of 100000, one per copy a board can hold (five a side), each laid out like the hero range. A copy's skill state, companions and per-hero values are keyed by its id, so copies never share any. The copy number `k` is board-local: no link or stored value carries it, a new copy takes the lowest free number, and a reader hands the numbers out again in tile order. `isHeroUnit` is true for a real hero and a Trial copy, the units the hero card lists and per-hero values belong to. A pick of a Trial unit has an id above every copy's, which names the unit and the tier of the card it comes from. It is a picker's id: the board places a free copy at that tier.

`inPhantimalBand` covers a phantimal and its companions, while `isPhantimalId` matches only the phantimal. Every id-range predicate is bounded above, so a higher range never reads as a lower one. `getMainCharacterId` subtracts the companion index instead of taking a modulo, so a synergy or phantimal companion resolves to its own owner and never to a base hero. Phantimal details are in [Seasonal Content](./SEASONAL.md).

Placeholder ids are written per faction and append-only, since links and saved teams carry them. A placeholder's real faction counts toward phantimal qualification. Its class and damage type are `none`, which no rule matches, and it is marked as not melee, so skills that pick by class or by melee ignore it without special cases.

## Placement rules

| Unit         | Team slot                    | Duplicates    | Moves to other team       | Swaps across teams |
| ------------ | ---------------------------- | ------------- | ------------------------- | ------------------ |
| Hero         | yes                          | once per team | yes                       | unless duplicate   |
| Placeholder  | yes                          | allowed       | yes                       | yes                |
| Companion    | yes, offset by skill bump    | n/a           | no                        | no                 |
| Phantimal    | no, one per team             | n/a           | if the new team qualifies | no                 |
| Synergy hero | no, one assist slot per team | not checked   | no                        | no                 |

Phantimal companions hold no slot either. The one-per-team and faction checks for phantimals live on `GridContext` (`placePhantimal`, `handleDrop`), since the engine has no game data.

`executePlaceCharacter` (`place.ts`) runs its checks in this order:

1. Reject companion ids, since companions exist only through their owner's skill.
2. Clear the occupant, if any, with its skill deactivated. A companion occupant is anchored on its main, so the whole unit leaves.
3. `performPlace`: the tile must be an available or occupied tile of that team, `canPlaceCharacterOnTeam` must pass, and the tile must be empty.
4. Activate the newcomer's skill.

`performPlace` never displaces an occupant. Replacing is the composite above, and swaps clear both tiles first. `resolveReplacement` judges a picker drop on an occupied tile against the board after the occupant leaves: a hero or placeholder gives back a slot, the synergy hero gives back the assist slot, and a phantimal gives back nothing.

Removal always succeeds, so `executeRemoveCharacter` uses no transaction. Removing a companion removes its main instead, and the main's skill then removes the companions. Team membership and capacity are read from tiles, so nothing else needs updating. Companion spawning, rollback and the capacity bump are covered in [Companion Skills](./skills/COMPANION.md).

## Moves, swaps and transactions

A move takes its team from the destination tile, so a same-board move can change teams. A same-team move or swap is a plain remove and place. A cross-team one deactivates the skill, moves, and reactivates on the new team. A cross-team swap is rejected if either hero already stands on its destination team (placeholders excepted).

`executeTransaction` (`transaction.ts`) runs steps in order and stops at the first that returns `false` or throws. Rollbacks then run in reverse order, so each sees the steps it depends on still applied, and a throwing rollback does not stop the rest. Rollbacks put companions back on their saved tiles, because reactivating a skill respawns them at random. A swap rollback empties both tiles before re-placing, since `performPlace` refuses an occupied tile. Composite operations refresh skills only after the whole transaction succeeds.

## Invert

The engine has one orientation. Ally holds the low hex ids and faces the high ids, and targeting and pathfinding assume it. Invert is only a view: each board's `Layout` is rebuilt with its `rotated` flag, which negates pixel offsets from the board center. Tiles, sprites, arrows, overlays, crops and hit-testing all derive from that one layout, so a click on a rotated board resolves to the engine hex under the cursor.

Two surfaces still need to know about rotation. `GridCharacters` paints sprites by rendered y, since grid storage order matches only the unrotated view, and `GridArtifacts` works out which artifact cell sits at the screen bottom. `BoardThumbnail` and `GridSnippet` build their own layouts and always draw unrotated. The flag travels in links as a display flag ([URL Serialization](./URL_SERIALIZATION.md)).

Rotating content is separate. `rotatedHexId` (`src/lib/grid.ts`) negates all three coordinates, and side-load uses it to mirror a saved formation onto the other team.

## Perspective

The perspective view draws the board the way the game's formation screen does: flattened, and leaning away from the viewer so lower rows are larger. `PERSPECTIVE` (`src/lib/layout.ts`) holds both numbers. The import's board fit keeps its own measurements of the game's camera, so a change to this look does not move it ([Screenshot Import](./IMPORT.md)). The flag is page state on `useGrids`, beside invert, because every board's layout reads it.

The two parts are built differently. The squash (`compression`) is a CSS `scaleY` on the board's container, which portraits and the arrow layers undo so they keep their shape. The lean (`tilt`) cannot be a CSS transform, since it is not affine and `getScreenCTM` could not invert it for hit-testing. It lives in the `Layout` like rotation, applied after any rotation, so every surface that draws from the layout follows it and `getScreenCTM` only has to undo the squash.

A transform leaves the box at the board's flat height, so in perspective `GridContainer` sizes the box to the squashed height of `drawnBounds`, the same extent team view crops to.

## Image export

Image export (`useGridExport`) trims every image to what it draws. A lifted hero's raised look and the marks of an open Placement tip are left out, and one picture that fails to load is missing from the image instead of stopping it. The trim cuts on whole pixels, because a fractional offset would resample, and so soften, the whole image. The image's resolution follows the board, not the screen, so every device saves the same image.

## Hero upgrade attributes

`src/lib/characters/attributes.ts` defines every per-hero attribute: the levelled upgrades (paragon, EX refinement) and the skill mode ([Skills](./SKILLS.md#skill-modes)). Attribute ids are append-only because saved teams and links carry them. The link codec's 4-bit value field caps `max` at 15, and character id 0 is reserved for future team-wide rows. Ids 4 and 5 are link-only: a link carries a paragon or refinement below zero under them ([URL serialization](./URL_SERIALIZATION.md)).

`src/lib/characters/upgradeLevels.ts` says what each level means. Paragon runs from -12 to 4: 1 to 4 are Paragon 1 to 4, 0 is Supreme+, and below zero the tiers count down from Supreme (-1) to Common (-12). Refinement runs from -5 to 4: 1 to 4 are R1 to R4, 0 is six stars, and below zero the EX weapon's stars count down from five (-1) to one (-5). A weapon has one star at EX +0 and gains one every five levels, up to six at EX +25. A tier below Mythic+ has no EX weapon. `fitLevels` gives the pair the game allows: below Supreme+ the refinement is cut to what the tier allows (four stars at Supreme, three at Mythic+, 0 below), and from Supreme+ up a refinement above its paragon is kept, since rosters made before the level picker hold such pairs.

Each board keeps one record per team and hero, keyed that way instead of by hex, so levels follow a hero across moves and each team tracks its copy separately. Records are sparse: a default value deletes its key, so an untouched board stores nothing. A record exists only while its real hero (`isRealHeroId`) stands on that side of the board, and every operation that can take a hero off the board prunes afterwards, so a hero that comes back starts at defaults. Companions, phantimals and placeholders never hold a record.

`clampAttr` runs wherever values are stored or written: `setAttr`, through which a decoded link reaches a board, the link writer and saved-team canonicalization. All three drop unknown attribute ids, and all three fit a hero's two levels with `fitLevels`. Rows are sorted by `compareAttrRows` everywhere they are emitted, because unsaved-change checks and import dedupe compare bytes.

## Map editor

The Arena page's maps list paints straight onto the live board while its Edit Tiles toggle is on. The brush picked there is kept in `useMapEditorStore`, and it is a tile state or a buff. Only empty, ally, enemy, blocked and breakable states are paintable. Occupied states come only from placing units. `GridTiles` paints on the press and on every tile the held main button then crosses, and a click in editor mode does nothing more, so it never opens the unit picker. Placed units and artifacts take no pointer while the toggle is on.

A tile state brush removes the occupant of an occupied tile first, since the tile's team may change under it. It then refreshes the board's skills, because terrain-aware skill paint (zones, blocked tiles) is not recomputed by a tile edit. Fill and Clear remove every unit before repainting, and Fill takes a tile state brush.

A buff brush puts its buff on an ally or enemy tile, in place of the one there, and the No Buff brush takes every buff off a tile. A tile holds one buff and can be a Hidden Tile as well, so the Hidden Tile brush leaves a tile's other buff on it. A tile that stops being an ally or enemy tile loses its buffs. Every board has a list of buffs of its own (`setBuffs`), which shows while no mode's list gives the board its buffs. Any edit makes the board a plain map: the buffs it showed stay on it as its own, and its list's effect goes. A press that changes nothing is no edit. The Arena's links carry the buffs the board shows and its saved board the board's own, since a mode map's buffs come back from its list ([URL Serialization](./URL_SERIALIZATION.md#binary-wire-format)). Clear and a move to another map remove them.

Links and saved boards store every non-default tile, so an edited map's tiles round-trip exactly, and its buffs do up to the 63 a board's link holds. A payload without a map key is matched to a preset by its tiles (`findMapByTiles`). An edited map matches none and keeps the board's current map key, which is what Clear returns to.

The Arena picks its map from the boards of the Supreme League, Supreme Arena, Guild Duel and Treasure Rush lists (`SL1` to `TR1`), through a menu (`MapMenu`) at the end of the tab row, or on a phone in its control rows ([Page controls](../ARCHITECTURE.md#page-controls)). The menu takes its slots and the one picked from `useArenaMapSlots`. An Honor Duel board picks from its own maps the same way, through `useDuelMapSlots` ([Honor Duel](./HONOR_DUEL.md#the-board)). A pick moves the board onto that map with the buffs it has on that mode's list ([Teams](./TEAMS.md#modes-and-types)). The Arena's saved board and its links carry no map key, so the pick is kept apart from them under `stargazer.arena.variant`, as plain text: the mode of the slot picked, `sl`, `sa`, `gd` or `tr`, such as `gd`. A map is on a mode's list at most once, so the mode and the board's map give the slot. The key is written on a pick and removed when the board becomes a plain map. On load the pick holds only when the board's map is on that mode's list, and anything else reads as no pick. While a pick holds the board shows that mode's buffs, and a plain map shows its own, which are none unless the editor painted them or a link brought them.
