# URL Serialization

Board state leaves the app in two formats. The binary link format (`src/lib/teams/binaryEncoder.ts`) carries every `?g=` link, whether from the Arena, the Teams page or `/share`. It also stores the Arena autosave under `stargazer.arena`, the one value it holds at rest. The JSON interchange format is url-safe base64 of a `MultiGridState`, and it holds the saved-team library, the per-mode autosave slots and backup files. Links never use JSON, and nothing exported uses binary.

The split follows what each format needs. Links must be short and are allowed to break. Stored teams must compare byte for byte and survive new app versions. `src/lib/teams/codec.ts` holds one encode and one decode per format.

An Honor Duel board has a small link format of its own, `?hd=`, which is also its stored value. It shares this format's bit and text helpers (`src/lib/teams/bitCodec.ts`) and its map ids, and [Honor Duel](./HONOR_DUEL.md#the-board-link) describes it.

## Decisions

Every link uses one self-describing codec. The envelope names a mode (the Arena is mode 0 with one board), and each page routes on the decoded mode instead of owning a format.

The format has no version field. The app and its links deploy together, links are disposable, and only the Arena autosave outlives a deploy. Golden-string tests freeze the layout, so any change to field order, section order, bit width or the URL alphabet fails them.

Decoding is strict, so a payload decodes exactly or not at all. Unknown mode ids, map ids and buff ids reject it, and so do buff rows out of order. So do a counted section with a zero count (the encoder never writes an empty section), a map id on an Arena board and buff tiles on a team mode's board. After the last board the stream must end cleanly, with fewer than 8 bits left and all of them zero. These rules exist because short payloads in other formats would otherwise read as plausible near-empty links.

## Binary wire format

All fields are written LSB-first. The board count comes from the mode, so it is never encoded.

```
Envelope, once (14 bits)
  mode id          3                    wire registry
  active board     3                    0-based, clamped to the board count
  display flags    8                    0 wrap, 1 skills, 2 perspective,
                                        3 inverted, 4 team view; 5-7 spare

Board header, once per board (14 bits)
  map id           6                    wire registry; 0 = no map
  section bitmap   8                    0 t, 1 c, 2 a, 3 s phantimals, 4 y,
                                        5 u, 6 s companions, 7 b

Sections, in bitmap-bit order
  tiles            count 6 + 9 each     hex 6, state 3
  characters       count 6 + 23 each    hex 6, character id 16, team 1
  artifacts        12, no count         ally 6, enemy 6 (0 = none)
  phantimals       count 4 + 11 each    hex 6, local id 4, team 1
  synergy          count 4 + 23 each    hex 6, local id 16, team 1
  upgrades         count 6 + 27 each    team 1, character id 16,
                                        attr id 6, value 4
  phantimal        count 4 + 13 each    hex 6, owner local id 4,
  companions                            companion index N 2, team 1
  buff tiles       count 6 + 12 each    hex 6, buff id 6
```

Teams are written as `team - 1` and read back with `+ 1`. An upgrade's value field holds 0 to 15, so a paragon or refinement below zero goes under a link-only attribute id as how far below zero it is: 4 for a paragon of -1 to -12 (written 1 to 12) and 5 for a refinement of -1 to -5 (written 1 to 5). The decoder turns them back and rejects the link when one holds 0 or a value past the lowest level, or when a hero carries one of its levels both ways. A version without these ids skips them, so it opens the link with those heroes at P0 and R0. The encoder throws rather than write a value outside 0 to 15. The flags byte is always present: the encoder requires `d`, so every link carries its sender's display flags. Grid Info visibility is a device preference (`useGridInfoPrefs`) and never travels in a link.

A board list that disagrees with the mode's board count is trimmed or padded with empty boards, because the decoder takes the count from the mode. A map key that names no registered map encodes as 0: the board still restores from its tiles. `decodeLink` returns null without logging, because old and mangled links are ordinary input. The bytes become text in a base64 variant (alphabet `A-Za-z0-9-_`, no padding) that the JSON format shares.

In memory, a board keeps phantimals and their companions together in `s`, a phantimal as its local id L and a companion as `N × 10000 + L`. The encoder splits the companions into the bit 6 section so the phantimal entry keeps its fixed 4-bit id, and the decoder appends them back to `s` after the phantimals. A companion entry with index 0 rejects, because index 0 is the phantimal itself. A board without companions leaves bit 6 unset.

Buff tiles are a board's `b`, rows of `[hexId, buffId]` in tile order, a tile with two buffs having a row for each, the lower id first. Only the Arena board carries them, since its buffs can be its own ([Grid](./GRID.md#map-editor)). A team mode's boards take theirs from the mode's map list, so the encoder leaves the section out of them. This Arena board has ally tiles 3 and 17, with Hidden Tile (1) and Battle Fervor (2) on 3 and Swift Shadow (3) on 17, and with display flags 22 it encodes as `gAUQKAyJMgzBIEQD`:

```json
{
  "t": [
    [3, 1],
    [17, 1]
  ],
  "b": [
    [3, 1],
    [3, 2],
    [17, 3]
  ]
}
```

Synergy locals reuse the character field's id space (hero as its base id, a companion as `N × 10000 + base`), and restore adds the synergy band offset back. An upgrade row's character id 0 is reserved for a future team-wide row. The id ranges themselves are in [Grid & Characters](./GRID.md).

### Validation and limits

`validateGridState()` filters entries before encoding, with a console warning for each, so every count matches the entries written. `writeBits` truncates oversized and fractional values alike, which would alias them to a different id on decode, so every id field must be an integer in range:

- Hex ids 1 to 63, tile states 0 to 7, and at most 63 tiles and 63 characters.
- Character and synergy local ids 1 to 65535, with at most 15 synergy entries.
- Artifact ids 1 to 63 or null. An out-of-range id becomes null so the other side's artifact survives, and an `a` that is not a two-element array is dropped.
- Phantimal entries L from 1 to 15, or `N × 10000 + L` with N from 1 to 3, at most 15 across both sections.
- Upgrade rows with known attr ids only and character ids 0 to 65535. Values clamp to the attribute's range for that hero (a skill mode's range is the hero's mode list, so a row for a hero without modes drops), duplicates keep the last row, default-valued rows drop (matching `canonicalAttrRows`), and at most 63 remain.
- Buff rows with a known buff id, each buff once per tile, sorted by tile and then buff id, at most 63.
- Teams 1 or 2.

A section left empty is omitted, which the decoder's zero-count rule relies on.

### Capacity and headroom

Contract tests fail when a mode, map or attr outgrows its field, including an attr whose max would not fit the 4-bit value, so nothing truncates on the wire.

| Field                  | Bits | Capacity | Limit it sets                                      |
| ---------------------- | ---- | -------- | -------------------------------------------------- |
| Mode id                | 3    | 8        | the Arena plus seven board counts                  |
| Active board           | 3    | 8        | modes of up to 8 boards                            |
| Display flags          | 8    | 8        | bits 5 to 7 spare                                  |
| Map id                 | 6    | 63       | 0 is no map; seasonal preset ids rotate            |
| Section bitmap         | 8    | 8        | every bit in use                                   |
| Hex id                 | 6    | 63       | the grid can grow to 63 hexes                      |
| Tile state             | 3    | 8        | one more state                                     |
| Character id           | 16   | 65,535   | companion index N up to 6 for base ids below 5,536 |
| Artifact id            | 6    | 63       | seasonal ids rotate, so the pool does not grow     |
| Phantimal local id     | 4    | 15       | 1 to 12 per season, 13 to 15 reserved for tests    |
| Attr id                | 6    | 63       | append-only ids                                    |
| Attr value             | 4    | 15       | level caps up to 15, 16 modes per hero             |
| Upgrade rows per board | 6    | 63       | 6 attrs per hero on a full board of 10 heroes      |
| Buff id                | 6    | 63       | 0 is never a buff                                  |
| Buff rows per board    | 6    | 63       | every tile once, and 18 of them twice              |

Adding content needs no format change: new heroes, maps, buffs, team types, board counts, artifacts, phantimal types, upgrade kinds and display toggles in the spare bits. A team type does not touch the wire at all. A new section does need a new format, since the section bitmap is full.

A change that outgrows a field needs a new format, which breaks every existing link. The Arena autosave is then converted once by a temporary migration holding a frozen copy of the old decoder.

## Wire registries

`src/lib/teams/wire.ts` maps the string keys to small ids. A buff's id is in its own table there: `hidden-tile` is 1, `battle-fervor` is 2 and `swift-shadow` is 3. 0 is never a buff, an id stays with its buff for good, and a new buff takes the next number. The Arena is mode 0, and a team mode's id is its board count, `1v1` 1 to `5v5` 5, so the table grows only for a new count. A type such as Supreme League travels as the boards' map ids. Map id 0 means no map, which Arena boards always use because their serialized tiles are authoritative. Every other map id is the `id` in the map's own arena JSON (`src/data/arena/`), which `src/lib/maps.ts` loads and checks for uniqueness; `wire.ts` looks it up in both directions.

The file imports no Vue and, apart from `maps.ts` (which loads only the arena JSON), no data, because the codec imports it. Contract tests check the mode table against `TEAM_MODES` instead.

A map id stays fixed while its map exists, since reassigning one that live data still carries would silently re-route those links. A retired id goes through a conversion window: a temporary migration converts it for as long as the migration lives, and the id is free once it is deleted. Seasonal preset maps rotate the same way.

## Reading a link

Every page calls `decodeLinkFromUrl` and routes on the payload's mode. The Arena accepts only mode `arena`, so a Teams link pasted there fails cleanly instead of rendering one board. The Teams page accepts team modes and falls back to the saved slot for anything else ([Teams](./TEAMS.md) owns that sequence). `/share` renders either kind as it is, and its Edit action reopens the same payload on `/` or `/teams`. The Arena page and `/share` look for `?hd=` first, and an Honor Duel link opens the Arena page on its Honor Duel tab. A link stays in the address only under its own board's tabs: a change of tab to the other board drops it, so a reload opens that tab's stored board. A link that fails to decode counts as absent, so a bad link can never overwrite an autosave.

Display flags travel with every link, and a `?g=` restore applies them. A payload without `d` (canonical saved-team data) leaves the viewer's toggles alone.

The Arena also reads `?tab=` for its side panel, as in `/?tab=charms`. `rosters` and `honorDuel` each open a tab. `characters` (the default), `seasonal`, `charms` and `mapEditor` open the Arena tab on its heroes, seasonal, charms or maps list (`src/utils/arenaLists.ts`). Each switch of tab, or of the Arena tab's list, writes the value as a step for Back, and `?tab=skills` goes to `/skills`.

## Restoring a board

`applyGridState` (`src/stores/boardRestore.ts`) first picks the map. A payload without `m` (Arena links and the autosave) adopts the preset its tiles reproduce, found by `findMapByTiles`, and otherwise every tile resets. Multi-board restores build each board on `resolveBoardMap`, the same rule canonicalization uses. It then restores in this order, each step for a reason:

1. Tiles, then the board's own buffs, each kept only on an ally or enemy tile.
2. Characters. Each main is placed (its skill spawns its companions), and those companions move to their saved hexes before the next main, so a spawned companion never takes a tile a later main needs.
3. Synergy units, with the same main and companion handling. They come before phantimals so a phantimal whose faction count depends on the synergy hero still qualifies.
4. Upgrade attributes, then artifacts.
5. Phantimals and their companions, through the phantimal placement checks.
6. `seedPhantimalBaseline()`, so the bulk restore does not look like a team starting to qualify.

A phantimal-band or synergy-band value found inside `c` or `y` is dropped. The JSON codec has no validation pass, and `200050 % 10000` would otherwise match hero 50's companions.

A multi-board restore caps the boards at `MAX_GRID_COUNT` (5) and then runs `grids.dedupeCharacters()`, because per-board checks cannot see the same hero on one team across two boards. Every restore ends with `grids.deriveSynergy()`, since the Synergy switch is never serialized, and each board's restore starts with `grids.admitSeasonal()`, which turns the Non-Seasonal switch off when the board holds a phantimal or a seasonal artifact.

## JSON interchange format

The payload is url-safe base64 (the same alphabet as links, no padding) of UTF-8 JSON. This example is a 1v1 on arena1 with Valen (43) at P4 R2 on ally hex 1, Rowan (33) on ally hex 2, and ally artifact 3, as canonical saved-team data:

```json
{
  "boards": [
    {
      "c": [
        [1, 43, 1],
        [2, 33, 1]
      ],
      "u": [
        [1, 43, 1, 4],
        [1, 43, 2, 2]
      ],
      "a": [3, null],
      "m": "arena1"
    }
  ],
  "mode": "1v1",
  "season": 8
}
```

| Field    | Holds                                                                           |
| -------- | ------------------------------------------------------------------------------- |
| `boards` | one object per board, with the sections below, each optional                    |
| `active` | the active board index, omitted when 0                                          |
| `d`      | the display flags byte, absent from canonical saved-team data                   |
| `mode`   | the team mode key                                                               |
| `season` | the season the content came from, 0 to 9999 ([Seasonal Content](./SEASONAL.md)) |

| Board field | Rows                                 | Holds                                                                                                                                                                               |
| ----------- | ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `t`         | `[hexId, state]`                     | tiles whose state differs from the map's default (`State` in `src/lib/types/state.ts`)                                                                                              |
| `c`         | `[hexId, characterId, team]`         | heroes and their skill companions; team 1 is ally, 2 is enemy                                                                                                                       |
| `s`         | `[hexId, localId, team]`             | phantimals (local id L) and their companions (`N × 10000 + L`)                                                                                                                      |
| `y`         | `[hexId, localId, team]`             | the synergy hero and its companions, ids as in `c`                                                                                                                                  |
| `u`         | `[team, characterId, attrId, value]` | hero attributes (1 paragon, 2 EX refinement, 3 skill mode), sorted, defaults left out; a level below zero keeps its own number here, and only the binary link moves it to id 4 or 5 |
| `a`         | `[allyArtifact, enemyArtifact]`      | artifact ids, `null` for none                                                                                                                                                       |
| `m`         | a string                             | the board's map key                                                                                                                                                                 |

Buff tiles (`b`) are not part of this format. `decodeTeamData` drops a `b` from every board it reads, so one in an imported file is ignored.

The serializer always writes `season`, and canonicalization keeps it instead of re-stamping. An absent `season` means no provenance, so readers treat the content as current. `decodeTeamData` rejects a payload unless every board is a plain object whose sections have these shapes, and it drops an invalid `season`. A payload with no mode, or a mode that disagrees with its board count, resolves to the smallest mode that fits (`resolveTeamMode`). Team types are never written: they are derived from the maps. The canonical form used by saved teams drops `active` and `d`, writes board keys in `BOARD_CONTENT_KEYS` order, normalizes `u` rows, and leaves out what the serializer never writes: an empty section, and an `a` that is not an ally and enemy pair with at least one set ([Teams](./TEAMS.md)). A saved team's data is interchange JSON, not a link: sharing goes through an export file or Copy Link, which re-encodes it as binary (`encodeMultiGridStateToLinkUrl`).

Adding a section is forward-compatible for rendering: an older client ignores the unknown key and shows the rest. It is not compatible for saving. An older client that imports an export or re-saves a loaded team canonicalizes through its own `BOARD_CONTENT_KEYS` and drops the new section for good. Binary links have no such leniency: an older client rejects a bitmap bit it does not know.

## Related documentation

- [Teams](./TEAMS.md): mode slots, the saved-team library, canonical data and restore sequences
- [Seasonal Content](./SEASONAL.md): season stamps and what loading strips
- [Grid & Characters](./GRID.md): unit id ranges, companions and the multi-board store
