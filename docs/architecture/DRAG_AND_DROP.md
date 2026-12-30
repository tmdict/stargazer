# Board Input

Units reach a board and move around it through mouse drags, touch taps and clicks. All of them end in the same drop router in `useGrids` (`src/stores/grids.ts`), so a drag, a tap and the hover cue before a drop apply the same rules.

Two things make this harder than it looks. HTML5 drag never fires on touch, so every drag gesture needs a tap equivalent. And the tiles are SVG while the portraits standing on them are HTML, so a pointer over a portrait never reaches the tile beneath it.

## Layers

```
GridManager                       click and hover handlers, drop handler, hex detector
├── GridTiles                     SVG, stacked by draw order:
│   ├── regular hexes
│   ├── skill-highlighted hexes
│   ├── skill outlines             and lane lines in perspective
│   ├── tile text
│   └── event layer               transparent, takes every tile event
├── GridArtifacts                 artifact cells, own native drag
├── GridCharacters                HTML portraits, the drag sources
├── SkillTargeting                SVG overlay, with lane lines in the flat view
└── GridArrows                    SVG overlay, under the skill overlay
```

SVG has no z-index, so `GridTiles` stacks its layers by draw order. The visual polygons carry no handlers. The transparent event layer is drawn last and receives every hover, click, drag and drop on the tiles. Portraits sit above the whole SVG and keep `pointer-events: auto` so they can be dragged, which is why a drag over a portrait needs the position detection described below.

## Dragging

One drag exists at a time, so `useDragDrop` keeps its state and document handlers at module level. That way the listener that one component adds is the same function another component removes. The payload goes into `dataTransfer` under `application/character` with a transparent drag image, and `DragPreview` (mounted in `App.vue`) draws the ghost instead.

`DragDropProvider` is mounted once per page (`HomeView`, `TeamsView`, `ShareView`) around the boards and the picker. It owns the document `drop`, `dragover` and `mousemove` listeners. Its `dragover` calls `preventDefault()`, which makes the whole page a drop target, so those listeners live and die with the provider's mount instead of the module. Each interactive `GridManager` registers its element, a tile lookup and a drop handler under its board id, and readonly boards register nothing.

Hover detection is hybrid. A tile's own `dragover` answers directly. On every `mousemove` and `dragover` the provider also looks up what is on top of the page at the pointer and asks the board that contains it, so a board under the open bottom sheet takes no drop. The board maps the screen point into SVG space through `getScreenCTM()` (the perspective squash included; its tilt is already in the layout's polygons), and `visibleHexAt` ray-casts it against the polygons of the tiles the board shows. A tile the Team toggle hides is never found. A drop on a tile stops propagation and sets `dropHandled`, two separate guards against the provider's document `drop` handling the same event. A drop anywhere else goes to the handler of the board under the pointer.

A tile's `dragleave` clears the hover only when position detection disagrees, because `dragleave` also fires when the pointer moves onto the portrait above the same tile.

### The frozen ghost

Two listeners can end a drag, and `endDrag` is idempotent because both can fire. The source element has its own `@dragend`, and `startDrag` adds a once-only one on the document.

- The document's covers a source whose own binding is gone by the end of the drag. It needs `dragend` to bubble, so the source must still be attached.
- The element's own covers a source that a drop removes, as a move to an empty tile does. `dragend` still fires on the detached element, but goes no further.

Browsers pick the innermost draggable element as the source, and images are draggable by default. The `<img>`s inside grid drag wrappers therefore set `draggable="false"`, keeping the wrapper with the listener as the source. Without it, a drop that swaps the image node mid-drag (a hero and a phantimal trading places flips a `v-if`) orphans the source, `dragend` reaches no listener, and the ghost freezes on screen.

### Hover after a drop

Mouse events resume the moment `isDragging` drops, which would flash a hover on the drop tile before the drag UI has cleaned up. `GridTiles` blocks the plain hover during a drag and for a short grace period after, then restores the hover on the tile the drop landed on.

## Drop routing

```
┌──────────────────────┐  ┌──────────────────────┐  ┌──────────────────────┐
│ drop on a tile       │  │ drop over a portrait │  │ tap after a lift     │
│ GridTiles            │  │ DragDropProvider     │  │ hex:click            │
└──────────────────────┘  └──────────────────────┘  └──────────────────────┘
            │                         │                         │
            └─────────────────────────┼─────────────────────────┘
                                      ▼
                  ┌──────────────────────────────────────┐
                  │ routeDrop                            │
                  │ gate: canDropCharacter               │
                  └────┬─────────────────────────────┬───┘
                       │                             │
                       ▼                             ▼
           ┌──────────────────────┐      ┌──────────────────────┐
           │ picker or same board │      │ cross board          │
           │ ctx.handleDrop       │      │ crossGridMove / Swap │
           └──────────────────────┘      └──────────────────────┘
```

A payload carries only the source coordinates (`sourceHexId`, `sourceGridId`). The router reads the unit id, team and slot from the live board at drop time, and a payload with no source is a picker placement.

`canDropCharacter` is both the router's gate and the predicate behind the hover cue (`drag-hover` with or without `invalid-drop`), so hover never promises a drop the router rejects. It checks page-wide rules that one board cannot see: per-team uniqueness across boards whenever a unit changes team, phantimal faction on each destination, a free hero slot where a hero replaces a phantimal, and the rules that companions and synergy heroes never leave their board and synergy heroes never change team.

Cross-board drops compose a remove and a place across two `Grid` instances, restoring the source when the place fails, because the single-board transactions cannot span two grids. A swap places the second unit only after the first succeeds, since a placement can evict a board's phantimal and a rollback could not bring it back. Upgrade attributes travel with each hero, including back to the source on a rollback. Any successful drop, picker drops included, makes the target board active.

For a drop that stays on one board the gate also asks the engine's own rules, `canMoveCharacter` and `canSwapCharacters` (`src/lib/characters/`), which the move and the swap run first themselves: per-board capacity and duplicates on a team change, and the units that never change team. The engine still has the last word, since a skill that cannot settle on its new team fails the transaction, which ends as a silent no-op with no hover warning.

## Taps and clicks

A board is in tap mode when its page passes `tap-mode`, which the Arena and the Teams page do at the widths where the side panel is a pull-up sheet. Tap mode decides how an empty tile adds a hero: tapping it targets it, and the next picker tap places there. The pointer type decides what a tap on a placed hero does, since a touch tap on a wide layout still lifts. Targets carry a board id as well as a hex id, because every board shares the same hex ids and only the tapped board should highlight. Whatever changes a board under a target (a map pick, a format switch, a load, a clear) clears the target itself, since the tile may then be another side's or hold a unit.

Moving and removing work through a lift. A tap on a placed hero lifts it, and a mouse click on a wide layout removes it instead. A tap elsewhere then swaps, moves or removes the lifted hero. The move and the swap go through `routeLiftDrop`, which builds a normal payload so the tap passes every drag gate.

A lift records its board, hex and unit id. Placements also change under a lift without any tap, such as a map switch or a board swap. `useLiftGuard`, installed once in `App.vue`, drops the lift as soon as its cell stops holding the lifted unit, so a stale lift can never eat a tap or move a hero the user did not lift.

The keyboard has no drag, so it works through lifts at every width. Each deployment tile is one stop for the Tab key, with a unit on it or not, and it is the tile that is named to a screen reader. The portrait drawn over it takes no focus, because it goes when its unit moves and would take the focus with it. A key press on a tile with a unit lifts the unit, a second one removes it, and a press on another tile moves or swaps it. On a wide layout a press on an empty tile opens the hero picker beside it, on a tap layout it targets the tile, and Escape drops a lift.

Every placement surface resolves a pick through `resolvePick`, so the picker, the popup and the targeted tile agree on what a pick does, including when it places a synergy copy.

`isTouchClick` (`src/utils/pointer.ts`) decides whether a click came from touch. It records the type of the last `pointerdown` or `pointerup` document-wide in the capture phase, and a recent press outranks the click's own `pointerType`. Safari before 18.4 synthesizes tap clicks with a missing or wrong `pointerType`, so trusting the click alone would read every tap as a mouse.

## Inspecting units

A placed unit opens its details without leaving the board, and the pickers and other hero icons inspect the same way. Every surface calls `useInspect`, a module-level target that `InspectModals`, mounted once at the app root, renders.

Three gestures reach it: a long-press with any pointer, a right-click, and the Skills button a lifted unit shows. A right-click sends no `click`, so it inspects without also placing, toggling or expanding; a macOS Ctrl+click may send one after its menu event, and `useLongPress` swallows it.

An icon that cannot go on a board, a charm or a charm type, has nothing else for a click to do, so a click opens its details too (`useInspectOnClick`), and releasing after the ring shows opens them instead of doing nothing.

`useLongPress` shares the press with each surface's own click or tap and with HTML5 drag. A short press stays an ordinary click or tap, and moving or starting a drag abandons the hold. A hold that lasts past a short press swallows the click the release produces, whether or not it opens the modal, in a document capture listener. That click would otherwise remove or lift the unit, and since the modal opens under the pointer, it would also land outside the modal and trip `useOverlay`'s click-outside close. The next `pointerdown` disarms the swallow, so a browser that sends no click after a long-press cannot eat a later one.

Android reports a touch long-press as a `contextmenu` event, sometimes before the timer fires. That event completes the hold in progress, and one that arrives after the hold has ended is ignored, so the modal opens once. Inspectable units and icons set `-webkit-touch-callout: none` and `user-select: none`, because iOS would otherwise answer the press with its image menu. A portrait image that is not a drag source sets `draggable="false"`, because a native image drag would start inside the move tolerance and abandon the hold.

## Grid events

A board's layers report input to `GridManager` with ordinary component events, and all state changes happen there. `GridTiles` emits `hexClick`, which passes the DOM event along so the handler can call `isTouchClick`. `GridCharacters` emits `unitEnter` and `unitLeave`, and `GridArtifacts` emits `artifactEnter` and `artifactLeave`. `GridManager` hands the unit events to `GridTiles`, which lights the tile under a hovered portrait, and all four to Placement tips. A component that can reach a store calls its actions directly.

`GridManager` owns every click decision in its one `hexClick` handler: the lifted-hero drop, a key press on a unit's tile, tap targeting, and the wide-layout remove or picker.

Readonly gating happens on different sides. `GridTiles` emits `hexClick` only on interactive boards. `GridCharacters` emits hover events on every board, and `GridTiles` ignores them on readonly boards and during the post-drag grace period. Removal is not an event: `GridCharacters` and `GridArtifacts` call `ctx.remove()` and `ctx.removeArtifact()` on their injected context directly.

## Artifacts

Artifacts sit in host cells beside the grid (`artifactHostHex`), which hold no tile, so they skip the hex pipeline and use element-level native drag under `application/artifact`. The payload is only `{ sourceCtxId, sourceTeam }`, and the live slot decides what moves. Browsers hide `dataTransfer` data during `dragover`, so `useDragDrop` mirrors the payload in `artifactDragPayload` for the hover check.

A target that `canDropArtifact` rejects gets `stopPropagation()` without `preventDefault()`, so the native not-allowed cursor shows and the provider's page-wide `dragover` cannot accept it. The drop goes through `routeArtifactDrop`, which shares `resolveArtifactDrop` with the hover check: an empty cell moves, a filled one swaps, and uniqueness is re-checked only on a team change. Artifact drag exists only on wide layouts. Touch can add and remove artifacts but not move them.

## Honor Duel equipment

A piece dragged from the Honor Duel list onto a unit also uses element-level native drag, under `application/duel-equipment` (`useDuelPieceDrag`). The drop target is the unit's portrait in `GridCharacters` and not a tile, because the piece goes to a unit, so the drag needs no hex detection and the hero pipeline never reads it. Whether a piece is in flight is kept for the board: a portrait's highlight ends with the drag, and while it lasts everything on the layer but the portraits lets the pointer through, so a portrait is the only drop target. Touch has no drag, so the row over a lifted unit opens the equipment picker instead ([Honor Duel](./HONOR_DUEL.md#what-a-unit-carries)).

## Board swap

Swapping two Teams boards (`useGridSwap`, committed by `grids.swapBoards`) uses pointer events instead of HTML5 drag, with module-level state for the same listener-identity reason. A press on a board's swap button that travels becomes a drag, and the release picks the board under the pointer through `[data-grid-board-id]`. Otherwise the button arms the swap and a click on another board completes it. On tap layouts a release counts as a tap only under a small travel limit, so swiping the board row neither selects nor cancels.

While a swap is armed, every board is covered by a button and what is under it is `inert`, so Tab goes from board to board. A key press on one completes the swap, with no second press on tap layouts, since the focused button already says which board it is. Escape, a press outside every board and a drag the browser cancels end the swap without a change.
