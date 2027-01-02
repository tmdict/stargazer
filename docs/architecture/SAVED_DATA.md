# Saved Data and Links

This page is for looking things up. It gives the exact shape of everything the site stores in a browser, puts in a link, writes to a file or keeps on Drive. It is the one doc that goes into this much detail, because a mistake in any of these formats breaks teams and links visitors already have.

## Rules for every format

- A new or changed format, key or field needs the owner's approval first ([AGENTS.md](../../AGENTS.md)).
- A key, field or bit keeps its meaning and its place.
- A reader that can't read a value falls back to a default, and the next write replaces what was there.
- A reader ignores fields it does not know, and the next write drops them. There are three exceptions. A write to `stargazer.prefs` keeps every field but its own, a record on Drive that did not change is written back as it was, and an unknown field in an entry of a [hero list](#hero-lists) makes that list unreadable.
- Times are milliseconds since the epoch, except `exportedAt`, which is ISO 8601.

Boards have three formats. Links use a compact binary one, and Honor Duel links another: they must be short, and they may break. Stored teams and files use JSON: they must compare byte for byte and outlive updates. Two stored values are in the binary formats, the Arena's own board and the Honor Duel board, so changing either layout breaks a board visitors have stored as well as links.

## What a browser stores

Everything is in `localStorage`. Clear data in the Data popup removes every `stargazer.*` key and reloads the page.

| Key                             | Holds                                                                                                                                              |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `stargazer.arena`               | The Arena board, as the text of a [binary link](#binary-links).                                                                                    |
| `stargazer.arena.variant`       | The mode whose map the Arena shows: `sl`, `sa`, `gd` or `tr`. Counts only while the board's map is on that mode's list.                            |
| `stargazer.hd.board`            | The Honor Duel board, as the text of [its link](#honor-duel-links).                                                                                |
| `stargazer.season`              | The season the Arena board was last cleaned for, such as `"8"`. Missing or not one to four digits counts as 7.                                     |
| `stargazer.teams.mode`          | The last-used mode, `1v1` to `5v5`. Anything else reads as `5v5`.                                                                                  |
| `stargazer.teams.active.<mode>` | One mode's [working boards](#working-boards).                                                                                                      |
| `stargazer.teams.display`       | The display switches as a decimal number, in the link's bit layout. Anything else reads as the defaults.                                           |
| `stargazer.teams.saved`         | The [saved teams](#saved-teams).                                                                                                                   |
| `stargazer.teams.sort`          | The saved teams' order, `name` or `recent`. Anything else reads as `recent`.                                                                       |
| `stargazer.rosters`             | The [rosters](#rosters).                                                                                                                           |
| `stargazer.rosters.active`      | The active roster's `id`. Missing, or naming a deleted roster, means All heroes.                                                                   |
| `stargazer.sync`                | The [Drive connection](#the-browsers-side-of-a-sync).                                                                                              |
| `stargazer.import.names`        | The team import's [record names](#screenshot-imports).                                                                                             |
| `stargazer.import.learned`      | The [faces learned](#screenshot-imports) from corrections.                                                                                         |
| `stargazer.fits`                | [Fit checks](#fit-checks) kept for later visits.                                                                                                   |
| `stargazer.placement.lists`     | A visitor's own [hero lists](#hero-lists).                                                                                                         |
| `stargazer.locale`              | The site's language: `en`, `ja`, `ko` or `zh`. Anything else reads as `en`, and a browser with none starts in its own language if the site has it. |
| `stargazer.skillLocale`         | The skill text's language. Anything unknown follows the site's. Removed when a site language is picked.                                            |
| `stargazer.recentHeroes`        | Recently viewed heroes by their name in links, newest first, at most 5: `["first-hero", "second-hero"]`.                                           |
| `stargazer.tags.expanded`       | `"0"` while lists show the mechanic filter as a menu. `"1"` or anything else means chips.                                                          |
| `stargazer.prefs`               | [Device preferences](#preferences-and-flags).                                                                                                      |
| `stargazer.flags`               | [One-time flags](#preferences-and-flags).                                                                                                          |

`sessionStorage` holds one key, `stargazer.chunk-recovery`: the path of a page being reloaded after a deploy, such as `"/teams"`.

## Unit ids

Every unit on a tile is one number, and its range says what it is. `N` is a companion's index and `L` a phantimal's number in its season. A Trial unit is an extra copy of a hero, or a creature, that an Honor Duel card brings.

| Ids             | Unit                                                                                      | Travels in links as |
| --------------- | ----------------------------------------------------------------------------------------- | ------------------- |
| 1–6999          | heroes                                                                                    | the id              |
| 7000–8999       | Honor Duel creatures, which stand on a board as Trial copies only                         | the id, in `?hd=`   |
| 9000–9999       | placeholders, one per faction                                                             | the id              |
| 10000–99999     | hero companions, `N × 10000 + hero`                                                       | the id              |
| 100000–199999   | phantimal `100000 + L`, its companions `100000 + N × 10000 + L`                           | without the offset  |
| 200000–299999   | synergy (friend assist) hero `200000 + hero`, its companions `200000 + N × 10000 + hero`  | without the offset  |
| 300000–1299999  | Trial copy `k` of a unit `300000 + (k − 1) × 100000 + unit`, its companions `+ N × 10000` | the unit's id       |
| 1300000–2299999 | a pick of a Trial unit `1300000 + tier × 100000 + unit`, never on a board                 | never               |

Links and saved teams carry these, so an id is never given to another hero, creature or placeholder. A season's artifacts and phantimals are the exception: they take over the ids of the season before. A phantimal's numbers 13 to 15 are kept for tests.

A hero's attributes have ids too, which are never reused:

| Id       | Attribute                     | Values                                                        |
| -------- | ----------------------------- | ------------------------------------------------------------- |
| 1        | paragon                       | 1 to 4, 0 for Supreme+, and -1 (Supreme) down to -12 (Common) |
| 2        | EX refinement                 | 1 to 4, 0 for six stars, and -1 (five) down to -5 (one)       |
| 3        | skill mode                    | its place in the hero's list of modes, 0 for the default      |
| 4, 5     | 1 and 2 below zero, in a link | how far below zero                                            |
| 101, 102 | Honor Duel tier and equipment | never in an Arena link or a saved team                        |

Below Supreme+ the refinement is cut to what the tier allows. A hero's list of modes is only ever added to at its end.

## Boards as JSON

Saved teams, working boards and files hold this, encoded as UTF-8 and then url-safe base64 without padding. A 1 v 1 board with two heroes, one of them at Paragon 4 and R2, and an artifact on the ally side:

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

| Field    | Holds                                                                                             |
| -------- | ------------------------------------------------------------------------------------------------- |
| `boards` | One object per board, each section optional.                                                      |
| `active` | The active board's position, left out when 0. Never in a saved team.                              |
| `d`      | The display switches. Never in a saved team.                                                      |
| `mode`   | `1v1` to `5v5`. Missing, or at odds with the number of boards, it becomes the smallest that fits. |
| `season` | The season the content is from, 0 to 9999. Missing means current.                                 |

| Section | Rows                                 | Holds                                                                                     |
| ------- | ------------------------------------ | ----------------------------------------------------------------------------------------- |
| `t`     | `[hexId, state]`                     | Tiles whose state differs from the default, by the numbers in `src/lib/types/state.ts`.   |
| `c`     | `[hexId, characterId, team]`         | Heroes, placeholders and hero companions. Team 1 is ally, 2 enemy.                        |
| `s`     | `[hexId, localId, team]`             | Phantimals and their companions, without the offset.                                      |
| `y`     | `[hexId, localId, team]`             | The synergy hero and its companions, without the offset.                                  |
| `u`     | `[team, characterId, attrId, value]` | Hero attributes, sorted, defaults left out. A level below zero keeps its own number here. |
| `a`     | `[ally, enemy]`                      | Artifact ids, `null` for none.                                                            |
| `m`     | text                                 | The map's key. Without one, the map is found from the tiles.                              |

The tiles in `t` win over the map's own, so a team on a removed map still opens. Buff tiles are not part of this format, and a `b` in a file is ignored.

A saved team's data is canonical: no `active` or `d`, sections in a fixed order, rows sorted, empty sections left out. An older version of the site drops a section it does not know when it saves, so a new section must be expected to get lost that way.

## Binary links

`?g=` on `/`, `/teams` and `/share` carries this, in the same base64 alphabet. Fields are written with the lowest bit first.

```
Envelope, once (14 bits)
  mode id          3                    0 the Arena, 1 to 5 the team modes
  active board     3                    0-based, clamped to the board count
  display flags    8                    0 wrap, 1 skills, 2 perspective,
                                        3 inverted, 4 team view; 5-7 spare

Board header, once per board (14 bits)
  map id           6                    0 = no map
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

A team is written as its number less one. The number of boards follows from the mode. An Arena board carries no map id, since its tiles say it all, and it alone carries buff tiles: `b`, rows of `[hexId, buffId]`, where 1 is Hidden Tile, 2 Battle Fervor and 3 Swift Shadow. This board has `d` 22 and encodes as `gAUQKAyJMgzBIEQD`:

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

A link decodes exactly or not at all. An unknown mode, map or buff, an empty section, buff rows out of order or a stray bit at the end refuses it, and a refused link counts as no link. This keeps text in another format from being read as a nearly empty board.

There is no version number. The site and its links are deployed together, and only the stored Arena board outlives a deploy. Tests hold fixed links, so a change to the layout fails them. Every bit of the section bitmap is in use, so a new section needs a new format, which breaks every link and needs a one-time conversion of the stored Arena board.

What the fields leave room for:

| Field                     | Capacity | Left                                     |
| ------------------------- | -------- | ---------------------------------------- |
| mode id                   | 8        | two more board counts                    |
| display flags             | 8        | three                                    |
| map id, buff id, artifact | 63       | seasonal maps and artifacts reuse theirs |
| hex id                    | 63       | 18 more tiles                            |
| character id              | 65,535   | companion index up to 6                  |
| phantimal local id        | 15       | 1 to 12 in use, 13 to 15 for tests       |
| attribute value           | 15       | 16 modes for a hero                      |
| rows in a section         | 63 or 15 | 63 where the count has 6 bits            |

A map's id is in its own file under `src/data/arena/`, and a buff's is in `src/lib/teams/wire.ts`. A map id may be given to another map only after its own map is gone and a temporary conversion for old data has run its course.

## Honor Duel links

`?hd=` on `/` and `/share` carries an Honor Duel board, lowest bit first, in the same alphabet. The browser stores its Honor Duel board as the same text, so a change to the layout needs a one-time conversion of the stored board.

| Part      | Field           | Bits | Holds                                                                      |
| --------- | --------------- | ---- | -------------------------------------------------------------------------- |
| Header    | view switches   | 8    | the display flags above; bits 5 to 7 are zero                              |
|           | map             | 6    | the id of one of the mode's maps                                           |
|           | parts           | 8    | bit 0 units, bit 1 artifacts; bits 2 to 7 are zero                         |
| Units     | count           | 4    | 1 to 15                                                                    |
| Each unit | tile            | 6    | 1 to 45; units come in rising tile order                                   |
|           | team            | 1    | 0 ally, 1 enemy                                                            |
|           | hero            | 14   | a hero's or a creature's id                                                |
|           | Trial           | 1    | 1 for a Trial unit                                                         |
|           | tier            | 2    | 0 Epic, 1 Legendary, 2 Mythic, 3 Supreme (a Trial unit's alone)            |
|           | equipment       | 8    | the piece's id, 0 for none                                                 |
| Artifacts | artifact, level | 8, 2 | the ally side's and then the enemy side's: id and level 1 to 3, or 0 and 0 |

Each board has exactly one text, and decoding is all or nothing, as for other links. Companions and copy numbers are left out, since placing the units makes them again. A unit that no longer exists is dropped, a tier its unit can't have moves to the nearest it can, and an unknown piece or artifact shows as none.

`AMHAEBQAHSQUgB6gs7YAFAgA` is:

```json
{
  "d": 0,
  "map": "arena1",
  "units": [
    { "hexId": 4, "team": 1, "heroId": 10, "trial": false, "tier": 1, "equipment": 7 },
    { "hexId": 9, "team": 1, "heroId": 10, "trial": true, "tier": 2, "equipment": 7 },
    { "hexId": 40, "team": 2, "heroId": 7001, "trial": true, "tier": 0, "equipment": 0 }
  ],
  "artifacts": { "ally": { "id": 5, "level": 2 }, "enemy": null }
}
```

## Page addresses

Shared links use these, so they keep working.

| Part       | On                                          | Holds                                                                                                         |
| ---------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `?tab=`    | `/`                                         | The open tab or list, as in `/?tab=charms`. An unknown one opens the heroes, and `skills` leads to `/skills`. |
| `?popup=`  | any page                                    | `about`, `data`, `contact` or `whatsNew`.                                                                     |
| `?lang=`   | an address without a language               | `en`, `ja`, `ko` or `zh`. Opens the site in that language and saves it.                                       |
| `?tag=`    | `/skills`, `/guide/mechanics`, a skill page | One mechanic, such as `debuff`.                                                                               |
| `&mods=`   | with `?tag=`                                | Modifiers of that mechanic, sorted, separated by commas: `?tag=temp-buff&mods=opening`.                       |
| `?energy=` | `/skills`, `/guide/mechanics`               | Starting energy, a whole hundred from 0 to 900. Not together with a mechanic.                                 |
| `?tab=`    | `/guide/mechanics`                          | `heroes`, `phantimals`, `artifacts` or `honorDuel`.                                                           |
| `#<name>`  | `/guide/mechanics`, a page of one kind      | A hero or an item, by its name in links.                                                                      |

A value the page does not know, or the same part given twice, does nothing, except that the first of two `?lang=` counts. It never narrows a list in a way the sender did not mean. What comes after `?` is read once the page has started, since built pages are made without it.

## Working boards

`stargazer.teams.active.<mode>`:

```json
{
  "data": "<boards as JSON, encoded>",
  "sourceId": "6f1d2c0a-3b4e-4f5a-9c7d-1e2f3a4b5c6d"
}
```

`data` is required, and may carry `active` and `d`. Without it the slot is empty, and one that can't be decoded gives the mode's starting boards. `sourceId` is the saved team the boards came from, or `null`.

## Saved teams

`stargazer.teams.saved` is a list of these, at most 500. A value that is not a list reads as no teams.

```json
[
  {
    "id": "6f1d2c0a-3b4e-4f5a-9c7d-1e2f3a4b5c6d",
    "name": "Cup team",
    "mode": "1v1",
    "data": "<boards as JSON, encoded>",
    "createdAt": 1790000000000,
    "updatedAt": 1790500000000
  }
]
```

| Field                    | Type   | Rule                                                           |
| ------------------------ | ------ | -------------------------------------------------------------- |
| `id`                     | string | Required, not empty. Kept through export and import.           |
| `name`                   | string | Required. Trimmed, cut to 60 characters, not empty after that. |
| `mode`                   | string | Required. Must match the number of boards in `data`.           |
| `data`                   | string | Required. Canonical [boards](#boards-as-json). Must decode.    |
| `createdAt`, `updatedAt` | number | Missing or not a number reads as `0`.                          |

A record that breaks a rule is dropped and the others still load.

## Rosters

`stargazer.rosters` is a list of these, at most 100.

```json
[
  {
    "id": "2b7e4c19-8a0d-4f36-b5e1-9c3a7d2f6e80",
    "name": "Main account",
    "heroes": {
      "5": {},
      "33": { "1": 4, "2": 2 }
    },
    "createdAt": 1790000000000,
    "updatedAt": 1790500000000
  }
]
```

`heroes` has a key for each hero in the roster, by id. Its value holds the hero's levels by [attribute id](#unit-ids), 1 and 2 only, with defaults left out, so `{}` is a hero at default levels. A level out of range moves to the nearest allowed one. `updatedAt` changes only when `heroes` does. The other fields follow a saved team's rules, and so does a record that breaks one.

## Exported files

Saved teams and rosters export in the same wrapper:

```json
{
  "app": "stargazer",
  "kind": "saved-teams",
  "exportedAt": "2026-09-27T10:00:00.000Z",
  "teams": []
}
```

| Field        | Rule                                                                            |
| ------------ | ------------------------------------------------------------------------------- |
| `app`        | `"stargazer"`, or the whole file is refused.                                    |
| `kind`       | `"saved-teams"` or `"rosters"`, or the whole file is refused.                   |
| `exportedAt` | Written, never read.                                                            |
| `teams`      | In a `saved-teams` file: records as above, each checked alone.                  |
| `rosters`    | In a `rosters` file, in place of `teams`: records as above, each checked alone. |

An import only adds. A record with the name and content of an existing one is skipped, and one whose `id` belongs to a different record gets a new `id` and " (imported)" after its name.

## Files on Drive

`stargazer-teams.json` and `stargazer-rosters.json`, in the app's hidden folder:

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
        "name": "Cup team",
        "mode": "1v1",
        "data": "<boards as JSON, encoded>",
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

| Field              | Type   | Rule                                                                                                                                                                                              |
| ------------------ | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `app`              | string | Must be `"stargazer"`.                                                                                                                                                                            |
| `kind`             | string | `"saved-teams-sync"` or `"rosters-sync"`. Anything else is not a sync file, and the sync stops.                                                                                                   |
| `records`          | array  | One entry per team or roster. An entry this browser can't read stays on Drive as it is.                                                                                                           |
| `records[].rev`    | number | The record's edit count, 1 or more.                                                                                                                                                               |
| `records[].past`   | array  | Fingerprints of the versions this one was built on, newest first, at most 16. An empty string is a version that was deleted. May stop short or be missing, and what it does not reach is unknown. |
| `records[].record` | object | The team or roster, by the rules of its library.                                                                                                                                                  |
| `deleted`          | array  | One marker per deleted record. A marker that breaks a rule is dropped, but one whose `past` alone can't be read still deletes.                                                                    |
| `deleted[].id`     | string | The deleted record's id.                                                                                                                                                                          |
| `deleted[].rev`    | number | One above the version it deleted.                                                                                                                                                                 |
| `deleted[].past`   | array  | The version deleted, then those before it.                                                                                                                                                        |
| `deleted[].at`     | number | When. A marker older than a year is dropped.                                                                                                                                                      |

### The browser's side of a sync

`stargazer.sync`. While it is missing or can't be read, the browser is not connected, and connecting again combines both sides without deleting anything.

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

| Field              | Type   | Rule                                                                                                                                      |
| ------------------ | ------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `account`          | string | The Google account's address. Required, not empty.                                                                                        |
| `syncedAt`         | number | When the last sync finished. Missing or not a number reads as `0`.                                                                        |
| `teams`, `rosters` | object | One per library, each with the two fields below. Required.                                                                                |
| `checksum`         | string | Drive's checksum of the file at the last sync. Empty when the next sync has to download the file whatever its checksum.                   |
| `seen`             | object | For each record id: its edit count, a fingerprint of its content and one of its name. An id the library no longer holds was deleted here. |

## Screenshot imports

`stargazer.import.names` holds the prefix, the player of the result screen's Ally tab and the player of its Enemy tab:

```json
{
  "prefix": "Cup",
  "left": "A",
  "right": "B"
}
```

A missing prefix is the current season, such as `S8`, and is never stored. Missing names are empty.

`stargazer.import.learned`:

```json
{
  "spec": {
    "descriptor": [32, 24],
    "box": [0.23, 0.2, 0.69]
  },
  "icons": [
    {
      "characterId": 104,
      "descriptor": "<base64 of 2304 bytes>",
      "learnedAt": 1789347604297
    }
  ]
}
```

| Field                 | Type    | Rule                                                                                  |
| --------------------- | ------- | ------------------------------------------------------------------------------------- |
| `spec`                | object  | How the faces were measured. Must equal the site's own, or nothing counts as learned. |
| `icons`               | array   | At most 100, the oldest dropped first. An entry that breaks a rule below is dropped.  |
| `icons[].characterId` | integer | The hero.                                                                             |
| `icons[].descriptor`  | string  | The face as 2304 signed bytes, in base64.                                             |
| `icons[].learnedAt`   | number  | When it was learned.                                                                  |

## Preferences and flags

`stargazer.prefs`, here with the Grid Info defaults and the dark look picked:

```json
{
  "gridInfo": {
    "master": false,
    "tileIds": true,
    "hover": false,
    "rules": true,
    "heroCard": false,
    "upgrades": false,
    "targeting": false,
    "coordinates": false,
    "heroSkin": false,
    "buffTiles": true
  },
  "theme": "dark"
}
```

A missing or non-boolean field of `gridInfo` takes its default. `hover` and `rules` are never both on, and a value with both reads as `hover`. `theme` is `"light"` or `"dark"`, and anything else follows the device.

`stargazer.flags` holds the day something happened once. `whatsNew` is the edition of What's New last opened. An entry that is not a date reads as unset, and a write drops names the site no longer uses.

```json
{
  "whatsNew": "2026-11-06"
}
```

## Hero lists

`stargazer.placement.lists` holds the lists a visitor changed on the Hero lists page:

```json
{
  "lists": {
    "first-list": {
      "entries": [
        3,
        { "list": "second-list" },
        { "line": true },
        { "every": { "class": ["mage"], "range": "ranged", "damage": "magic" } }
      ],
      "site": [1, 2, 3]
    }
  }
}
```

An entry is a hero's id, another list to bring in, the line below which order stops mattering, or every hero of a kind. A kind is given by one or more of `class` (a list of classes), `range` (`melee` or `ranged`) and `damage` (`physical` or `magic`). `entries` is the visitor's version and `site` the site's at the time, so the page can say when the site's has changed since.

An unknown hero is dropped from its list. A list goes whole when the site no longer has it, or when it holds an entry that can't be read or brings in a list the site no longer has. The page has a line for each. A list may have one line at most, `every` entries only below it, and may not bring itself in. One that breaks this after an update of the site is kept and shown with its problem.

Export and Copy write the changed lists that break none of these rules, entries only. The site never reads this file:

```json
{
  "app": "stargazer",
  "kind": "placement-lists",
  "exportedAt": "2026-11-08T10:00:00.000Z",
  "lists": {
    "first-list": [3, 1, 2]
  }
}
```

## Fit checks

`stargazer.fits` keeps how well teams suit maps, as worked out in this browser:

```json
{
  "build": "sl.worker-B7x2kQ9a.js",
  "maps": {
    "arena1": {
      "68,74,94,116,121": 21.5
    }
  }
}
```

| Field               | Type   | Rule                                                                                                                                          |
| ------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `build`             | string | The worker's file name, which changes with its code and data. A value from another build is never used.                                       |
| `maps`              | object | By map key, or `edited:` and the tiles for an edited map, the one that gained points longest ago first.                                       |
| `maps[map][lineup]` | number | The points, at full precision, by the lineup's hero ids joined by commas. A lineup whose best formation there breaks a hard rule is left out. |

Past 2,000 entries whole maps are removed, the oldest first.

## Map lists

`src/data/maps.json` is not stored in a browser, but its field names are fixed in the same way. It gives each of the game's modes its boards, in order:

```json
{
  "sl": [
    { "map": "arena1" },
    { "map": "preset-sr9", "buffs": [{ "id": "battle-fervor", "tiles": [4, 42] }] }
  ],
  "sa": [{ "map": "preset-sr9", "effect": "nourishing-forest" }],
  "gd": [{ "map": "arena1" }],
  "tr": [{ "map": "preset-sr13" }]
}
```

| Field                  | Type             | Rule                                                                                   |
| ---------------------- | ---------------- | -------------------------------------------------------------------------------------- |
| `sl`, `sa`, `gd`, `tr` | list             | A mode's boards. One entry when every board plays the same map.                        |
| `map`                  | string           | The map's file name under `src/data/arena/`, at most once in a list.                   |
| `buffs`                | list, optional   | The board's buffs.                                                                     |
| `buffs[].id`           | string           | The name of the buff's text under `src/locales/buff/`.                                 |
| `buffs[].tiles`        | list of numbers  | Ally or enemy tiles of the map. Only `hidden-tile` can share a tile with another buff. |
| `effect`               | string, optional | The name of an effect on the whole board.                                              |

The order of the lists is the order of the Arena's map menu, and a list that breaks a rule is refused as the file loads.
