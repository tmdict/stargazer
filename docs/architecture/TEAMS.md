# Teams

The Teams page (`/teams`) edits several boards at once and keeps a library of saved teams. A mode is a board count, `1v1` to `5v5` for one to five boards, and each mode keeps its own working team, so switching modes never loses work. Within a mode, a type such as Supreme League, Supreme Arena, Guild Duel or Treasure Rush is a named list of maps, one per board.

What makes the page tricky is that the same team data enters from many places (the mode's autosave, a saved team, a share link, a one-sided load, a screenshot import), and all of them must end up as boards that obey the same rules.

## How it fits together

```
┌────────────────────────── TeamsView ───────────────────────────┐
│ tab state · display flags · save/load handlers                 │
└──────────┬────────────────────────────────────┬────────────────┘
           ▼                                    ▼
┌─ TeamsBoards ──────────────┐    ┌─ TeamsPanel ─────────────────┐
│ - GridControls + picker    │    │ - the Arena tab's lists,     │
│   and team save actions    │    │   rosters                    │
│                            │    │ - SavedTeamsList (default)   │
│ - BoardsRow → GridBoard ×N │    │   → TeamPreview thumbnails   │
└──────────┬─────────────────┘    └──────────────┬───────────────┘
           ▼                                     ▼
┌─ useTeamsRestore ──────────────────┐    ┌─ teamLibrary ────────┐
│ - switch/load/?g= sequences        │    │ - SavedTeam records  │
│ - useTeamsPersistence (mode slots) │    │ - import/export      │
└──────────┬─────────────────────────┘    └──────────────────────┘
           ▼ useGrids: N GridContexts (see GRID.md)
```

Every stored form of a team, whether a mode's autosave, a saved team or a backup file, is the same encoded `MultiGridState` JSON string. Share links carry the same content in the compact binary link format ([URL Serialization](./URL_SERIALIZATION.md)).

## Modes and types

`src/lib/teams/modes.ts` defines both. Board counts are unique across modes, so a mode key, a board count, an autosave slot and a link's mode id all name the same thing. The page's picker names a mode by its number of maps. An in-game mode that uses existing board counts is a list in `src/data/maps.json`, a `TEAM_VARIANTS` row, a label and a full name, not a new mode, and never reaches storage or links. Where a language's label is an abbreviation (`SL`), hovering it in a picker or in the Saved tab's filter shows the full name: `variantOptions` gives both their choices, and adds the name only where it differs from the label, so a language that labels a type with its full name keeps the same text in both. A type names the modes it is played in: Supreme League only `5v5`, Supreme Arena and Guild Duel only `3v3`, Treasure Rush `2v2` to `5v5` with the same map on every board. Each type keeps its list in `src/data/maps.json`, which also gives the Arena its map menu.

A team's type is never stored. `matchVariant` compares the boards' maps, in order, against the default list and then the mode's types, and the result is either a type, the default, or nothing for hand-picked maps. Because it is derived, a season that changes the Supreme League map list only edits that one list, in `src/data/maps.json`: saved teams keep their maps and stop reading as Supreme League.

The lists also carry the buff tiles, since the game gives a buff to a mode's board rather than to its map. A set of boards whose maps match a type as a whole takes each board's buffs from that type's entry, and any other set takes none, so saved teams, exports and the Teams page's links hold no buff data. The Arena board alone can hold buffs of its own, which its links carry ([Grid](./GRID.md#map-editor)). A type's entry can also give a whole board an effect, as the Supreme Arena's weekly one is. It shows only while the type's list gives the board its buffs, as an info mark at the board's top left corner (`MapEffectTip`), and links and saved teams never hold it. This file is a data contract. Each type is its boards in board order, and a type that plays one map on every board lists it once:

```json
{
  "sl": [
    { "map": "arena1" },
    { "map": "preset-sr9", "buffs": [{ "id": "battle-fervor", "tiles": [4, 42] }] }
  ],
  "sa": [
    {
      "map": "preset-sr10",
      "buffs": [{ "id": "hidden-tile", "tiles": [28, 35, 42, 44, 45, 1, 2, 4, 11, 18] }]
    },
    {
      "map": "preset-sr9",
      "buffs": [
        { "id": "hidden-tile", "tiles": [1, 4, 7, 39, 42, 45] },
        { "id": "battle-fervor", "tiles": [4, 42] }
      ],
      "effect": "nourishing-forest"
    }
  ],
  "gd": [
    {
      "map": "preset-sr8",
      "buffs": [
        { "id": "battle-fervor", "tiles": [3, 43] },
        { "id": "swift-shadow", "tiles": [17, 29] }
      ]
    }
  ],
  "tr": [
    {
      "map": "preset-sr13",
      "buffs": [
        { "id": "battle-fervor", "tiles": [1, 45] },
        { "id": "swift-shadow", "tiles": [17, 29] }
      ]
    }
  ]
}
```

| Field                  | Type             | Rule                                                                                                                              |
| ---------------------- | ---------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `sl`, `sa`, `gd`, `tr` | list             | A type's boards in board order, under its `TEAM_VARIANTS` key; one entry when every board plays the same map.                     |
| `map`                  | string           | The map's file name under `src/data/arena/`, at most once in a list.                                                              |
| `buffs`                | list, optional   | The board's buffs; missing means none.                                                                                            |
| `buffs[].id`           | string           | The name of the buff's text under `src/locales/buff/`: the game's own sentence for it in each app locale.                         |
| `buffs[].tiles`        | list of numbers  | The tiles it sits on, each an ally or enemy tile of the map, in any order. Only `hidden-tile` can share a tile with another buff. |
| `effect`               | string, optional | The name of the effect on the whole board, whose name and sentence come with the data pack; missing means none.                   |

The order of the lists is the order of the Arena's map menu. `src/lib/mapModeLists.ts` refuses a list that breaks a rule when it loads. `npm run data` builds in the texts of the effects the lists name, so it runs again after a list names another one, and `npm run build` stops on an effect without a text in every site language.

The buff `hidden-tile` gives its hero nothing: it hides the hero from the other player until the battle starts. The board marks it in blue, and the placement engine does not count a hero on it. A hidden tile can hold one other buff as well, whose marks then take turns with the blue ones round the tile.

A board's serialized tile states (`t`) are authoritative. Restoring resets every tile and replays `t`, so a team on a map that no longer exists still loads, previews and exports. For a board saved without a map key, or with the key of a map that no longer exists, `resolveBoardMap` picks the preset its tiles reproduce; failing that the board keeps its key, or takes the default map when it has none.

Every Teams page load goes through `normalizeTeamPayload`. It drops seasonal content from other seasons ([Seasonal Content](./SEASONAL.md)), pads or truncates the payload to the mode's board count, and removes synergy units on modes that do not allow them, since a hand-crafted synergy unit would slip past the duplicate check. `/share` shows payloads as they are.

## Board layout

`BoardsRow` lays out the boards on the Teams page and on the multi-board share view, and it sets every board's size. Above the narrow layouts (769px and wider) the boards shrink so that a row of them fits the row's width, never above the breakpoint's size: 36 hex radius from 1600px and 32 below. A mode of four or five boards splits into rows, two and two or three and two, unless all its boards fit in one row at a hex radius of 32 or more. Up to three boards share one row.

A fitted board never goes under a hex radius of 22, just under the phone's 23. Smaller tiles are hard to hit by touch, and touch screens wider than 768px get the fitted layout. When the boards of a row would have to go under it, the row holds two boards instead, so five boards stand two, two and one, and three stand two and one. If two still do not fit, the boards keep the smallest size and the row scrolls sideways. The rule is `fitBoardsRow` in `src/utils/boardsRowFit.ts`.

The Wrap toggle shows for modes of four or five boards. Turned off, it puts the boards in one row at the breakpoint's size, which scrolls sideways. The narrow layouts always use that row, at 30 from 481px to 768px and 23 below.

The page's Copy and Download save the same rows on every screen, whatever the window shows: five boards as three and two and four as two and two with Wrap on, and otherwise one row. `useGridExport` captures an off-screen copy of the boards laid out that way, so the page does not move.

The row measures its room from a box whose width the boards do not decide, so a new size never changes the measurement it came from. On the Teams page that box is the row. The share view's card shrinks to its boards, so its row measures the overlay and takes off the padding and border of each box in between. One feedback remains: smaller boards can make a classic scrollbar go, which widens the room by the scrollbar's width, and the larger boards that fit there bring it back. The room therefore only counts as wider once it grows by more than a scrollbar.

In a row, a board's box drops the empty sides of the square it draws in (`trimSides` on `GridContainer`). Outside team view the box is as wide as the flat board draws in both views, so switching to the perspective view moves no board. Team view keeps its own crop, held inside that width.

## Storage and restore

The page keeps these `localStorage` keys. The library's shape is under Saved-team library below.

| Key                             | Example          | Holds                                                                                                                      |
| ------------------------------- | ---------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `stargazer.teams.mode`          | `"5v5"`          | The last-used mode: `1v1`, `2v2`, `3v3`, `4v4` or `5v5`. Anything else reads as `5v5`.                                     |
| `stargazer.teams.active.<mode>` | the object below | One mode's working boards (its slot). The page autosaves it on every change and reads it on open and on every mode switch. |
| `stargazer.teams.display`       | `"6"`            | The display toggles as a decimal number, in the link's display-flags bit layout. Anything else reads as the defaults.      |
| `stargazer.teams.saved`         | see below        | The saved-team library.                                                                                                    |
| `stargazer.teams.sort`          | `"name"`         | The library's sort order, `name` or `recent`. Anything else reads as `recent`.                                             |

A mode slot:

```json
{
  "data": "<encoded boards>",
  "sourceId": "6f1d2c0a-3b4e-4f5a-9c7d-1e2f3a4b5c6d"
}
```

| Field      | Type           | Rule                                                                                                                                                                                                                                             |
| ---------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `data`     | string         | Required. The boards in the JSON interchange format ([URL Serialization](./URL_SERIALIZATION.md)), which here may carry `active` and `d`. A slot without it reads as empty, and an undecodable payload falls back to the mode's starting boards. |
| `sourceId` | string or null | The saved team the boards were loaded from or last saved to, or `null`. Any other value reads as `null`.                                                                                                                                         |

A field the reader does not know is ignored and dropped by the next write.

`useTeamsRestore` owns every mode switch:

1. Pause autosave and flush the old mode's slot.
2. Set and persist the new mode.
3. Restore the new mode's slot, or build its starting boards. Exactly one rebuild happens, and the payload's display flags are ignored.
4. Clear board-specific selection.
5. Adopt the slot's `sourceId` if that saved team still exists.
6. Resume autosave.

Every whole-board apply (mode switch, slot restore, saved-team load, `?g=` link) goes through `restoreMultiFromEncodedState`, which handles board order, companion placement, duplicate repair across boards, and the phantimal baseline. A `?g=` link overwrites its mode's slot with `sourceId` null, because a shared link is nobody's saved team. A link that fails to decode or apply, or an Arena link, falls back to the saved slot.

Autosave only writes after the page has started it, so a page that failed to load game data can never overwrite a slot. It writes a slot only when the boards differ from what the page last read or wrote there, so a tab left open does not overwrite what another tab has stored since. Boards the browser refuses to store stay in memory until a write lands, and a switch back to their mode finds them.

Display toggles (skills, perspective, team view, invert, wrap) are device preferences shared by every mode. Share links carry them and a `?g=` restore applies them, since showing the sharer's view is the reason for a link. Slot and saved-team restores ignore them.

## Saved-team library

`src/stores/teamLibrary.ts` holds the records (`src/lib/teams/savedTeam.ts`) and stores them under `stargazer.teams.saved` as a JSON array, one record per saved team. A value that is not an array reads as an empty library.

```json
[
  {
    "id": "6f1d2c0a-3b4e-4f5a-9c7d-1e2f3a4b5c6d",
    "name": "Valen P4 test",
    "mode": "1v1",
    "data": "<encoded boards>",
    "createdAt": 1790000000000,
    "updatedAt": 1790500000000
  }
]
```

| Field       | Type   | Rule                                                                                                                                                            |
| ----------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`        | string | Required, not empty. Kept across export and import.                                                                                                             |
| `name`      | string | Required. Trimmed and cut to `MAX_NAME_LENGTH` (60) characters, not empty after trimming.                                                                       |
| `mode`      | string | Required: `1v1`, `2v2`, `3v3`, `4v4` or `5v5`. The number of boards in `data` must match (1 to 5).                                                              |
| `data`      | string | Required. The boards in the JSON interchange format ([URL Serialization](./URL_SERIALIZATION.md)), canonical: no `active` or `d`, fixed key order. Must decode. |
| `createdAt` | number | Milliseconds since the epoch. Missing or not a number reads as `0`.                                                                                             |
| `updatedAt` | number | Milliseconds since the epoch. Missing or not a number reads as `0`.                                                                                             |

A record that breaks a rule is dropped with a console warning, and the others still load. A field not in the table is dropped the next time the library is saved. These rules hold across the library:

- A record's `data` is canonical: no viewer state, a fixed key order and no section the serializer would leave out, so equal content is byte-equal. The store canonicalizes on save instead of trusting callers.
- `teamContentKey` decides whether the boards differ from their saved team. It ignores the season stamp on teams with no seasonal content, so a season change does not mark them as edited.
- Canonicalization rebuilds each board from `BOARD_CONTENT_KEYS`, so a `GridState` section missing from it is silently dropped from saved teams. A section with units is also read by `preview.ts` and `sideLoad.ts`.
- Loading validates each record on its own (known mode, matching board count, data that canonicalizes). One bad record is dropped, never the library.
- Records on removed maps or with other seasons' content stay valid. Loading strips the old content from the boards while the record keeps it.
- Every change re-reads the stored library first, and an open tab's list follows what another tab saves. If a write fails, the store keeps working in memory and reports the loss, instead of claiming the save worked. The store never shows messages; components do.
- The library holds at most `MAX_SAVED_TEAMS`.
- A card's Load and Duplicate replace the boards of the team's mode, so they ask for a second press when those hold unsaved work (`holdsUnsavedBoards`).

## Loading one side

The Load menu stamps a saved one-sided team onto the live boards without touching the other side (`src/lib/teams/sideLoad.ts`, executed by `grids.loadTeamSide`). A team qualifies when every unit on every board belongs to the same side.

It is deliberately not a restore. It clears the destination side, then places each unit on its saved hex, or a random free tile when the map puts that hex elsewhere or something already stands there. It never replaces a unit, so it cannot undo its own work. Phantimals place after the heroes, because their faction check needs the lineup. Maps, display flags and `sourceId` stay as they were, and the change shows up as ordinary unsaved edits.

Generate on the Arena and Teams puts a generated set on the ally side through the same loader (`useFillSide`). The PvP team generator's Open in Teams opens its set as a new team instead, so Save cannot overwrite the team the boards held. The two pages pass each other notes in the browser's history entry, never stored and in no link (`src/lib/pvp/generator/handover.ts`).

## Screenshot import

The team screenshot import ([Screenshot Import](./IMPORT.md#the-team-import)) ends here. The page starts a new team as New does, so the import never merges into the previous one. `grids.applyLineups` then places the plan's lineups as a one-sided load does (`placeSide`), again without a restore, and the page saves the boards as a new team.

## Thumbnails

`BoardThumbnail` draws a board as an SVG from a record's decoded data, never from the live boards or a DOM capture, and it renders from the record's own `t` so a thumbnail shows exactly what Load produces. A card's Copy and Download serialize those SVGs onto a canvas, because WebKit fails to capture SVG content from the DOM.

The Saved tab builds a team's card, thumbnail included, only while the card is near the viewport (`MountOnVisible`), and takes it down again when it scrolls away. A full library is 500 teams, and a phone runs out of memory with every card built.

## Backup files

`src/lib/teams/transfer.ts` reads and writes the saved-teams file:

```json
{
  "app": "stargazer",
  "kind": "saved-teams",
  "exportedAt": "2026-09-27T10:00:00.000Z",
  "teams": [
    {
      "id": "6f1d2c0a-3b4e-4f5a-9c7d-1e2f3a4b5c6d",
      "name": "Valen P4 test",
      "mode": "1v1",
      "data": "<encoded boards>",
      "createdAt": 1790000000000,
      "updatedAt": 1790500000000
    }
  ]
}
```

| Field        | Type   | Rule                                                                      |
| ------------ | ------ | ------------------------------------------------------------------------- |
| `app`        | string | Must be `"stargazer"`, or the whole file is rejected.                     |
| `kind`       | string | Must be `"saved-teams"`, or the whole file is rejected.                   |
| `exportedAt` | string | When the file was made, ISO 8601. Written, never read.                    |
| `teams`      | array  | Saved-team records, each following the library's rules and checked alone. |

A field the reader does not know is ignored. Import only merges. A malformed file is rejected whole, while each record is validated on its own. Duplicates of existing teams are skipped, keyed on content plus name, so an old export of an unchanged team still matches after a season change. Records keep their ids across a round trip; a record whose id belongs to a different existing team comes in under a fresh id. The reading and merging live in `src/lib/exportFile.ts`, shared with the roster file.

## Rosters

A roster is a named hero pool with each hero's upgrade levels (`src/lib/rosters.ts`, `src/stores/rosters.ts`). The active roster decides two things: which heroes the pickers offer, and the levels a hero starts with when placed from them. With no active roster the source is All heroes, the full list at default levels.

After placement the hero and its levels belong to the board. Editing levels on the board never reaches the roster, and editing the roster never changes placed heroes. Boards, saved teams, links and restores never refer to a roster.

The Rosters tab and the PvP team generator edit rosters through one component, `RosterEditor.vue`, which edits whatever hero pool it is given. The roster screenshot import ([Screenshot Import](./IMPORT.md#the-roster-import)) saves with `create`, which writes the roster's name and heroes in one write and makes it the active roster.

| Key                        | Holds                                                                                            |
| -------------------------- | ------------------------------------------------------------------------------------------------ |
| `stargazer.rosters`        | a JSON array of rosters, at most `MAX_ROSTERS` (100); a value that is not an array reads as none |
| `stargazer.rosters.active` | the active roster's `id` as a plain string; absent, or naming a deleted roster, means All heroes |

```json
[
  {
    "id": "2b7e4c19-8a0d-4f36-b5e1-9c3a7d2f6e80",
    "name": "Main account",
    "heroes": {
      "5": {},
      "33": { "1": 4, "2": 2 },
      "43": { "1": 4, "2": 4 }
    },
    "createdAt": 1790000000000,
    "updatedAt": 1790500000000
  }
]
```

| Field       | Type   | Rule                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ----------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`        | string | Required, not empty. Kept across export and import.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `name`      | string | Required. Trimmed and cut to `MAX_NAME_LENGTH` (60) characters, not empty after trimming.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `heroes`    | object | Required. Keyed by real hero id; a key means the hero is in the pool. Each value is that hero's level record, keyed by upgrade attribute id (`UPGRADE_ATTRS`: 1 paragon, 2 EX refinement), so a new upgrade needs no roster change. Default levels are left out, so `{}` means owned at default levels. Other attributes and entries that are not real hero ids drop. Paragon runs from -12 (Common) to 4 and refinement from -5 (one star) to 4, below zero meaning a tier under Supreme+ or fewer than six stars; a level outside its range clamps, and below Supreme+ the refinement is cut to what the tier allows. |
| `createdAt` | number | Milliseconds since the epoch. Missing or not a number reads as `0`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `updatedAt` | number | Milliseconds since the epoch, changed only by edits to `heroes`. Missing or not a number reads as `0`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |

A roster that breaks a rule is dropped with a console warning, and the others still load. Heroes are stored in ascending id order with levels in canonical form, so equal content is byte-equal.

Imports merge with the backup-file rules above, keyed on the `heroes` object. The roster file:

```json
{
  "app": "stargazer",
  "kind": "rosters",
  "exportedAt": "2026-09-27T10:00:00.000Z",
  "rosters": [
    {
      "id": "2b7e4c19-8a0d-4f36-b5e1-9c3a7d2f6e80",
      "name": "Main account",
      "heroes": { "5": {}, "33": { "1": 4, "2": 2 } },
      "createdAt": 1790000000000,
      "updatedAt": 1790500000000
    }
  ]
}
```

| Field        | Type   | Rule                                                            |
| ------------ | ------ | --------------------------------------------------------------- |
| `app`        | string | Must be `"stargazer"`, or the whole file is rejected.           |
| `kind`       | string | Must be `"rosters"`, or the whole file is rejected.             |
| `exportedAt` | string | When the file was made, ISO 8601. Written, never read.          |
| `rosters`    | array  | Rosters, each following the rules above and checked on its own. |

## Drive sync

`src/lib/sync/` keeps the saved-team and roster libraries in step with a copy in the visitor's own Google Drive, so the same records reach their other devices. The browser's libraries stay the copy the site works from. A sync carries changes both ways, one library at a time.

Each library has one file in the app's hidden Drive folder. For every record a sync compares three things: the browser's copy, Drive's entry, and the browser's note of how the record stood when the two last agreed (`mergeLibrary`). The note is what tells a record added here from one deleted elsewhere. A change is a rename or a content change, and the two are compared separately.

| In this browser  | On Drive                                                 | Result                                                                                                            |
| ---------------- | -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Added or changed | Nothing                                                  | Uploaded, with its edit count one higher.                                                                         |
| Nothing          | Added or changed                                         | Drive's version is taken.                                                                                         |
| Nothing          | Changed, in a version not built on this browser's        | Both are kept, as for content changed on both sides.                                                              |
| Deleted          | Nothing                                                  | A deleted marker goes to Drive.                                                                                   |
| Nothing          | Deleted marker                                           | Deleted here.                                                                                                     |
| Nothing          | Deleted marker for a version not built on this browser's | Kept and uploaded again.                                                                                          |
| Renamed          | Content changed, or the reverse                          | Both changes carry.                                                                                               |
| Renamed          | Renamed differently                                      | Drive's name is kept.                                                                                             |
| Content changed  | Content changed differently                              | Both are kept. Drive's version keeps the record, and this browser's becomes a new record named "(other version)". |
| Changed          | Deleted marker                                           | Kept and uploaded again.                                                                                          |
| Deleted          | Changed                                                  | Drive's version is taken.                                                                                         |
| Nothing          | Missing with no marker, or an older count than the note  | Uploaded again.                                                                                                   |

Drive cannot refuse a save over a file that changed since it was read, so two devices saving at once can overwrite each other. The rules are built for that. A record missing from Drive is never read as deleted, since only a marker deletes. The edit count orders versions without trusting a clock. The same count over different content can only be two separate edits, so it is settled as a conflict. A device whose save replaced another's can go on to a higher count before the other syncs again, so each entry and marker also lists the versions it was built on (`past`). A later version whose list does not hold this browser's version at its count is an edit made beside it, and both are kept. Where the list does not reach that count, the later version is taken. One case stays open: when two saves of the same record overlap twice within a short time, a browser can meet an entry with an older count than its note. It cannot tell its own earlier version from another device's edit, so it uploads its own version again, and the other device's edit is replaced without a copy. An update of the site can do the opposite and make a copy of a record nobody edited: an older version drops a part it does not know and notes the shorter content, so the same record read in full after the update looks like a second edit. Nothing is lost. The sync also looks the file up again just before saving and starts over when it changed. After three restarts it stops without saving to Drive, and the next sync carries on from the note.

These rules hold across a sync:

- A browser with no note treats every record as added, so a first sync combines both sides and deletes nothing. A record never synced that matches a Drive record in name and content takes that record's id.
- If the merged library would pass `MAX_SAVED_TEAMS` or `MAX_ROSTERS`, the sync changes nothing.
- A sync that would delete more than half of a library in this browser stops until the visitor answers, with storage left as it is. The answer covers the records the question was about and no others. A sync that started over counts what it deleted before.
- A stored record the library can no longer read is dropped, and counts as deleted here. When the stored library is missing or unreadable as a whole, nothing is known of what it held: the sync sets the note aside and combines both sides like a first sync. A later sync, in this tab or another, writes the library again and ends that.
- An entry this browser cannot read stays on Drive as it is and is not brought in. An entry it reads and does not change goes back as it came too, so a browser on an older version of the site strips nothing it does not know. A file that is not the library's sync file stops the sync.
- A deleted marker counts for a year. After that it deletes nothing and is dropped.
- The browser is saved before Drive, and the note is written after each. A record keeps its earlier note until its entry is on Drive, so the next sync works out again whatever a failed save left undone. A record the visitor chose to keep has no note until then, so it is never deleted on a later try.
- Only `src/utils/googleDrive.ts` talks to Google. An access pass lasts about an hour, is never stored, and needs a press to renew. A pressed sync whose pass Google has ended early says so. A full Drive and an answer that breaks off have messages of their own.

On the page, `useDriveSync` holds the connection and the pass for every Drive button and for the Data popup's card. The Teams page's Data button opens that popup and carries the saved teams' dot. A sync runs on a press. While a pass is held it also runs a few seconds after a library changes and when the tab comes back into view. One tab syncs at a time, under a Web Lock, and the other tabs follow through storage, which also clears a problem or a question they still show. A sync the visitor did not press stays quiet when it fails or has a question, and the button's dot and the card say so instead. A Drive button's dot speaks for the library the button sits beside: it shows when that library holds changes Drive does not, when a problem or a question concerns that library, and on every button when a problem stops every sync. A page that has not synced yet shows no dot for that alone. When a sync brings a newer version of a saved team, Teams boards that came from that team and hold no unsaved changes take the newer version. Boards with unsaved changes let go of the team: they become an unsaved team, which Save offers to name "(other version)", and both versions are kept. `onNewerVersion` decides which, `followSavedTeam` applies it to stored boards, and the Teams page to the boards on show. Another tab's save does the same to the boards on show. Boards tied to a team that took another id in a first sync stay tied to it, except in another tab that was open at the time. For a connected visitor, Google's sign-in script loads when a Drive button shows and when the Data popup opens, because Safari opens Google's window only while it handles the press itself and loading the script takes longer than a tap. A visitor who has never connected loads nothing from Google until a press. A press that comes before the script has arrived, such as a first Connect on Safari, asks the visitor to press again. A pass is held only for the account Google names for it. If Google's window is answered with another account than the connected one, that account starts with no notes, so its Drive is merged as a first sync. The site's Google client ID, a public label, is `DRIVE_CLIENT_ID` in `src/utils/googleDrive.ts`.

The files on Drive are `stargazer-teams.json` and `stargazer-rosters.json`. The teams file:

```json
{
  "app": "stargazer",
  "kind": "saved-teams-sync",
  "records": [
    {
      "rev": 3,
      "past": ["9f2c1a7b", "51d0c3aa"],
      "record": {
        "id": "6f1d2c0a-3b4e-4f5a-9c7d-1e2f3a4b5c6d",
        "name": "Valen P4 test",
        "mode": "1v1",
        "data": "<encoded boards>",
        "createdAt": 1790000000000,
        "updatedAt": 1790500000000
      }
    }
  ],
  "deleted": [
    {
      "id": "0b9d7c55-1f6e-4a0b-8d2c-7e5f4a3b2c1d",
      "rev": 2,
      "past": ["7be9a0f3"],
      "at": 1790600000000
    }
  ]
}
```

| Field              | Type   | Rule                                                                                                                                                                                                                                                                                                                                      |
| ------------------ | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `app`              | string | Must be `"stargazer"`, or the file is not a sync file.                                                                                                                                                                                                                                                                                    |
| `kind`             | string | `"saved-teams-sync"` in the teams file, `"rosters-sync"` in the rosters file. Anything else: not a sync file.                                                                                                                                                                                                                             |
| `records`          | array  | One entry per saved team or roster. Must be an array.                                                                                                                                                                                                                                                                                     |
| `records[].rev`    | number | The record's edit count, a whole number of 1 or more.                                                                                                                                                                                                                                                                                     |
| `records[].past`   | array  | Content fingerprints of the versions this one was built on, newest first: the first is the version at the edit count before `rev`, the next the one before that. An empty string stands for a count at which the record was deleted. At most 16 strings. The list may stop short or be missing, and a count it does not reach is unknown. |
| `records[].record` | object | A saved team, or in the rosters file a roster, as its library stores it and checked with its rules.                                                                                                                                                                                                                                       |
| `deleted`          | array  | One marker per deleted record. Must be an array. A marker that breaks a rule is dropped, but one whose `past` alone cannot be read still deletes.                                                                                                                                                                                         |
| `deleted[].id`     | string | The deleted record's id.                                                                                                                                                                                                                                                                                                                  |
| `deleted[].rev`    | number | The edit count the delete took, one above the version it deleted.                                                                                                                                                                                                                                                                         |
| `deleted[].past`   | array  | The same list for a marker: the version that was deleted, then the versions before it.                                                                                                                                                                                                                                                    |
| `deleted[].at`     | number | When it was deleted, in milliseconds since the epoch. Read only to drop markers older than a year.                                                                                                                                                                                                                                        |

The browser keeps its side under `stargazer.sync`. While the key is missing or cannot be read, the browser is not connected, and connecting again is a first sync.

```json
{
  "account": "you@gmail.com",
  "syncedAt": 1790600000000,
  "teams": {
    "checksum": "0cc175b9c0f1b6a831c399e269772661",
    "seen": { "6f1d2c0a-3b4e-4f5a-9c7d-1e2f3a4b5c6d": [3, "9f2c1a7b", "c40d2e11"] }
  },
  "rosters": {
    "checksum": "92eb5ffee6ae2fec3ad71c777531578f",
    "seen": { "2b7e4c19-8a0d-4f36-b5e1-9c3a7d2f6e80": [1, "51d0c3aa", "7be9a0f3"] }
  }
}
```

| Field              | Type   | Rule                                                                                                                                                                                                                                                  |
| ------------------ | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `account`          | string | The connected Google account's address, as Drive reports it. Required, not empty.                                                                                                                                                                     |
| `syncedAt`         | number | When the last sync finished, in milliseconds since the epoch. Missing or not a number reads as `0`.                                                                                                                                                   |
| `teams`, `rosters` | object | One per library, each with the two fields below. Required.                                                                                                                                                                                            |
| `checksum`         | string | Drive's checksum of that library's file at the last sync. Empty before the first one, while a save to Drive is unfinished, and while the file holds entries this browser cannot read, so that the next sync downloads the file whatever its checksum. |
| `seen`             | object | The note. For each record id, three values: its edit count, a fingerprint of its content and a fingerprint of its name. An id here that the library no longer holds was deleted in this browser.                                                      |

## Related documentation

- [Grid](./GRID.md): board contexts and the multi-board store
- [URL Serialization](./URL_SERIALIZATION.md): the link format and the canonical team form
- [Seasonal Content](./SEASONAL.md): season stamps and what loading strips
- [Screenshot Import](./IMPORT.md): reading match screenshots into a new team and the hero roster into a new roster
