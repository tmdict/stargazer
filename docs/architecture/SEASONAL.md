# Seasonal Content

Three things rotate with the game's seasons: phantimals (units that stand on the grid beside the heroes), the seasonal artifacts, and charms (per-hero skill upgrades shown with the skill text).

Two facts shape the design. Stargazer's seasonal ids restart each season (artifacts from 7, phantimals by faction), so a bare id cannot say which season's unit it names. And a new season's skill text usually reaches the data pack weeks after the game flips, so a season has to ship without it and pick the text up later.

## Where the content comes from

```
     pack update ──────▶  data pack: text, icons, ─────┐
          │               each hero's charms           │ npm run data
          │ writes                                     ▼
          └────────────▶  seasonal data files ───────▶ app
                                                       ▲
  by hand ─────────────▶  tags, targeting, skill code ─┘
```

| Content                             | Files                                                                     | Written by  |
| ----------------------------------- | ------------------------------------------------------------------------- | ----------- |
| Phantimal id, faction, range, flags | `src/data/seasonal/phantimal/<slug>.json`                                 | pack update |
| Phantimal names                     | `src/locales/seasonal/phantimal/`                                         | pack update |
| Phantimal skill text                | data pack, one file per language                                          | pack update |
| Artifact id and stats               | `src/data/seasonal/artifact/` (pre-season: `src/data/artifact/`, by hand) | pack update |
| Artifact names                      | `src/locales/seasonal/artifact/`                                          | pack update |
| Artifact effect text                | data pack, one file per language, pre-season included                     | pack update |
| Charm text                          | data pack, one file per language                                          | pack update |
| Each hero's charm and charm types   | data pack, `text/skill/hero-charms.json`, one file for every language     | pack update |
| Charm tags and rules                | `src/data/seasonal/charm/<id>.json`, only for a charm that has any        | hand        |
| Phantimal and artifact tags         | `tags` in each phantimal and artifact data file                           | hand        |
| Phantimal skills, artifact arrows   | `src/lib/skills/seasonal/phantimal.ts`, `src/lib/skills/artifact.ts`      | hand        |
| Icons                               | data pack                                                                 | pack update |

A pack update writes the structural files at a season's start. An artifact's id is 6 plus its place in the season's set, and a phantimal's follows its faction. Ids are baked into share links, so an update never changes an existing file's id within a season. Hand-set fields such as `targeting` and `tags` are kept within a season, and the previous season's files are removed.

The same update brings the season's text and icons into the data pack. The app reads the pack's copy in `src/pack/`, and `npm run build` stops when a seasonal artifact or phantimal in the data files has no icon there, and lists those with no text yet.

## Reused ids

`CURRENT_SEASON` (`src/lib/seasonal.ts`) is the highest `season` in the loaded data files, so the season changes when a cutover deploys, not on a date. Every saved team records the season it was saved in. When a stored team comes from another season, its phantimals and seasonal artifacts are dropped as it is read (`stripRetiredSeasonal`). The saved record itself keeps them until it is saved again. `teamContentKey` includes the stamp only when a team has seasonal content, so a season change does not mark other teams as edited.

The arena autosave is stored without a season, so `runSeasonRotationPass` (`src/utils/seasonRotation.ts`) keeps a marker (`stargazer.season`, a decimal string such as `"8"`) and strips the autosave once per season change. A missing marker, or one that is not one to four digits, counts as season 7 (`PRE_MARKER_SEASON`), the season the marker shipped in.

Share links carry no season, so an old link shows whatever the current season has under its ids. Links are treated as disposable, so this is accepted.

Phantimal skills are keyed by id, so they have the same problem: a leftover skill would run on the next season's phantimal with that id. Each registration therefore names its phantimal (`phantimal-<slug>`), and a test fails when a name no longer matches the data file holding its id. Artifact rules are keyed by artifact name instead, so a leftover rule matches no artifact and draws nothing. Another test requires every seasonal data file's `season` to equal `CURRENT_SEASON`, so a partial bump fails too.

## Phantimals

A phantimal takes a grid tile like any unit, under the id `100000 + L`, where L is the local id from its data file. Occupancy, targeting, pathfinding and movement read whatever stands on a tile, so they need no phantimal-specific code. Three rules differ from heroes:

- It holds no team slot, and a team fields at most one.
- It can only swap places within its own team.
- Its team needs at least `PHANTIMAL_FACTION_REQUIREMENT` (3) heroes of its faction. A data file's `qualifyingFactions` lets it count more than one faction.

The faction rule is checked on placement, on cross-team moves, and by a watcher on each board. The watcher removes a phantimal whose team stops qualifying and places one when a team starts qualifying. It fires once per change, so a phantimal the user removed stays removed. Bulk restores (links, team loads, board moves) reset its baseline with `seedPhantimalBaseline`, so a saved team without a phantimal loads without one.

Local ids 1 to 12 are available per season. Ids 13 to 15 are reserved for tests, and the 4-bit link field allows nothing higher.

### Companions

The phantimal id range mirrors the hero range: a phantimal's companion is `100000 + N × 10000 + L`, the same arithmetic hero companions use. That lets the generic companion skill (`createCompanionSkill` with `raisesCapacity: false`) handle spawning, removing both together, moving and restoring. All id math for this range lives in `src/lib/characters/phantimal.ts`. The skill registry must not strip the phantimal offset, or phantimal 5 would pick up hero 5's skill.

A companion spawns on a random free tile of its team, and if there is none, placing the phantimal fails. It has no data file: its portrait slug and range come from the owning phantimal's skill (`companionImageModifier`, `companionRange`).

### Spirit Marks and the targeting switch

A Spirit Mark puts a crown [unit badge](./SKILLS.md#unit-badges) on the unit on the tile behind (or in front of) its phantimal, at the top of the portrait. A mark shows only while the phantimal's data file sets `"targeting": true`, and stays hidden otherwise, even with the Skills toggle on. Phantimals always draw their normal attack arrows at their range. The registry holds one skill per id, so a phantimal that has a companion takes its mark as `withEffects` over the companion skill. A companion can carry its own mark, measured from its own tile and drawn by its owner's skill (Wedge of Power marks the hero behind it).

Every phantimal's marks follow one rule (`spiritMarkBadges`, `src/lib/skills/utils/spiritMark.ts`):

- Marks go out one at a time, the phantimal's first and then its companions'.
- A mark goes to a hero or a hero's companion, such as Phraesto's shadow or Zanie's turrets, and never to a phantimal or a phantimal's companion.
- A unit holds one mark, so a later mark passes over a marked unit, and the tile it stands on, as if it were not there.
- A mark tries the tiles of its chain in order and takes the first unit it can. If none is left, it is not drawn.

Links store phantimals in each board's `s` section by local id, with companions as `N × 10000 + L` (bit layout in [URL Serialization](./URL_SERIALIZATION.md)). An id with no data renders on the grid as a removable "?".

## Seasonal artifacts

The six pre-season artifacts (`season: 0`) never rotate. An artifact draws targeting arrows exactly when `ARTIFACT_TARGETING` has an entry under its name, so adding the rule turns it on, and the artifact leaving the data at a cutover turns it off.

## The Non-Seasonal format

The Format menu's Non-Seasonal switch keeps phantimals and the season's artifacts off a lone board, leaving the permanent artifacts (season 0). The board rules are in [Grid](./GRID.md). Generate follows the switch: the set is chosen as usual, then each team trades its artifact for a permanent one, and its board is drawn without the phantimal.

## Phantimal and artifact tags

Phantimal and artifact data files, the six pre-season artifacts included, carry hand-written `tags` in the form a hero's take ([Mechanic tags](./SKILLS.md#mechanic-tags)), with places of their own. The Mechanics guide shows them all. The Seasonal list and the Skills pages filter by them as a hero list does ([The mechanic filter](./SKILLS.md#the-mechanic-filter)).

```json
{
  "id": 16,
  "name": "hurricane",
  "season": 8,
  "stats": { "hp": 23.9, "def": 44.9, "ranged-def": 18.2 },
  "tags": {
    "dmg-boost": [{ "level": 1, "mods": ["ally"] }],
    "haste": [{ "level": 7, "mods": ["ally", "global"] }],
    "knockback": [{ "level": 1 }]
  }
}
```

| Field                | In          | Holds                                                                                                                                          |
| -------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `tags`               | both        | One key per tag, with a list of effects. Left out when there are none.                                                                         |
| `level`              | an artifact | The first level whose text has the effect.                                                                                                     |
| `skill1` to `skill5` | a phantimal | The skill that has the effect, by its place in the game's order, and the first level whose text has it: `"energy-battery": [{ "skill4": 2 }]`. |
| `mods`               | both        | The modifiers that describe the effect. Left out when there are none.                                                                          |

An effect names one place. `skill2` is a phantimal's second skill, while on a hero it is the slot after the ultimate, so the site shows a phantimal's skill by its own name and never by a hero's label. An artifact belongs to no unit, so what it gives a team is `ally` and never `self`. A test holds every place to the English skill text.

## Charms

A charm is a four-tier skill upgrade shared by several heroes, so its text is stored once under its id (the season and the charm's place in the season's list, `s8-1`) and each hero points to it. The charms' text sits in each language's skill text folder, in a file whose name starts with an underscore, which the route and hero walks skip.

Which hero holds which charm comes from the data pack, in `text/skill/hero-charms.json`, one file for every language:

```json
{
  "heroes": {
    "contess": {
      "charm": "s8-10",
      "types": ["bloodlust", "blast", "arcane", "cheetah", "ruthless"],
      "recommended": "arcane"
    },
    "chippy": { "charm": "s8-8" }
  }
}
```

| Field         | Type     | Meaning                                                                                                     |
| ------------- | -------- | ----------------------------------------------------------------------------------------------------------- |
| `heroes`      | object   | One entry per hero with a charm, keyed by the hero's data file name.                                        |
| `charm`       | string   | The hero's charm: the id its text is stored under.                                                          |
| `types`       | string[] | The charm types the hero can use, in the game's order. Left out for a hero with none.                       |
| `recommended` | string   | The type the game marks as recommended, one of `types`. Left out with `types`, or when the game marks none. |

`loadCharms` (`src/lib/dataLoader.ts`) groups the list into charms, each with the heroes sharing it. A copy of the site without the data pack has no list, so it runs with no charms, and none of the tags and rules below. A build stops when the pack holds charm text without this list, or the list without charm text.

A charm type is a named pair of stat bonuses for Mythic charms; a hero can use some of the types, and the game recommends one of them. Each language's skill text folder names the types in `_charm-types.json`, keyed by type in the order the list shows them, each with a `name` and its `bonus` lines, and `images/seasonal/charm/<type>.png` holds a type's symbol. A build stops when a named type has no picture.

The Arena tab's Charms list shows both (`src/components/charm/CharmSelection.vue`), with the filter of every list over the charms' tags. A copy of the site with no charms has no Charms list. Names and text follow the reader's skill-text language, so the types appear once that language has loaded. Neither goes on a board, so a click opens the details as a right-click or a hold does ([Board Input](./DRAG_AND_DROP.md)).

What is written by hand about a charm sits in `src/data/seasonal/charm/<id>.json`, a file that exists only for a charm with tags or rules:

```json
{
  "id": "s8-10",
  "tags": {
    "atk-up": { "tiers": [1, 2, 3, 4], "mods": ["ally"] },
    "heal-synergy": { "tiers": [1, 2, 3, 4] },
    "healing-up": { "tiers": [3, 4], "mods": ["self"] },
    "temp-buff": { "tiers": [1, 2, 3, 4], "mods": ["ally", "orion", "perseus"] }
  }
}
```

```json
{
  "id": "s8-11",
  "tags": {
    "dmg-boost": { "tiers": [1, 2, 3, 4], "mods": ["ally"] },
    "shield": { "tiers": [3, 4], "mods": ["ally", "atk-based"] }
  },
  "rules": [
    {
      "team": "ally",
      "tile": "behind",
      "goal": { "target": "ranged" },
      "weight": "charm",
      "note": "Raises the ranged damage of the ally 1 tile behind its holder."
    }
  ]
}
```

| Field   | Type   | Meaning                                                                                                                                                                                                                           |
| ------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`    | string | The charm's id, the same as the file's name.                                                                                                                                                                                      |
| `tags`  | object | Optional. Each tag gives every tier (1 to 4) whose text carries the effect, plus the modifiers that describe the effect when it has any. Each tier's text is complete on its own, so an effect present from Elite lists all four. |
| `rules` | array  | Optional. The charm's placement rules ([Placement](./PLACEMENT.md)).                                                                                                                                                              |

`loadCharacters` adds the tags to every hero sharing the charm as `{ "charm": <tier> }` pins that carry the tag's modifiers, so the hero-list filter, the Mechanics guide and the skill-page chips treat them as the hero's own tags. Charm ids change with the season, so a file left from the last season names a charm the pack no longer lists; its tags and rules reach no hero, and the file is deleted by hand.

## Season cutover

```
game flips ──────▶ phase 1: structure ──▶ deploy   (no skill text yet)
text arrives ────▶ phase 2: text ───────▶ deploy
mechanic known ──▶ phase 3: targeting ──▶ deploy   (one phantimal at a time)
```

Each phase ships on its own, because a season's text arrives weeks after the flip, and an artifact's or phantimal's targeting can follow only once its mechanic is known. Phase 1 brings the new ids, names in every app locale, artifact stats, phantimal factions and ranges, and portraits. Until phase 2 brings the text, which artifacts, phantimals and charms may each get on a different build, their modals show a pending line (`app.skill-details-pending`). A phantimal's and an artifact's `tags` follow its text; the build notes one that has text and no tags. In phase 3 an artifact draws arrows from the deploy that adds its rule, and a phantimal's Spirit Mark from the one that sets its `targeting`.

Nothing stored is rewritten at a cutover: stale teams are cleaned as they are read, and each device's arena autosave on its first visit after it. `PRE_MARKER_SEASON` does not change.

The PvP data file keeps working across a cutover until the next season's file arrives. While its season is not `CURRENT_SEASON`, its seasonal artifact ids name the new season's artifacts (`artifactSurvives`), so the PvP pages count each as a typical artifact and save their sets without seasonal artifacts or phantimals.

## Related documentation

- [URL Serialization](./URL_SERIALIZATION.md): the `s` section and its bit layout
- [Teams](./TEAMS.md): where saved teams are loaded and normalized
- [Skills](./SKILLS.md): the skill registry and artifact targeting
