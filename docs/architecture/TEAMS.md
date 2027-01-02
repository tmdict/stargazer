# Teams

The Teams page edits several boards at once and keeps a library of saved teams. It also holds rosters, which are a visitor's own heroes with their levels.

The hard part is that a team can arrive in many ways: what was on the page last time, a saved team, a link, a screenshot, the team generator. All of them have to end up as boards that obey the same rules.

## How it fits together

```
                  last visit, link,                screenshot,
                    a saved team,           one side of a saved team,
              a set from the generator         Generate on a board
                          │                             │
                          ▼                             ▼
               ┌─────────────────────┐       ┌─────────────────────┐
               │ restore: replaces   │       │ place units: fills  │
               │ every board         │       │ one or both sides   │
               └──────────┬──────────┘       └──────────┬──────────┘
                          └──────────────┬──────────────┘
                                         ▼
                                  ┌─────────────┐   autosave   ┌─────────┐
                                  │ the boards  │─────────────▶│ browser │
                                  └──────┬──────┘              └─────────┘
                                         │ Save
                                         ▼
                                  ┌─────────────┐   sync       ┌─────────┐
                                  │ the library │◀────────────▶│ Drive   │
                                  └─────────────┘              └─────────┘
```

## Modes and types

A mode is a number of boards, from one to five, and nothing else. Each mode keeps its own unsaved boards, so switching between modes never loses work.

Supreme League, Guild Duel and the game's other events are types, and a type is only a list of maps. A team does not store its type. The page compares the team's maps with each list and names the type that matches. When a season changes a list, one file changes, and older teams keep their maps and simply stop matching.

The same lists say which tiles carry buffs, because the game gives buffs to an event's board and not to the map.

## Replacing boards and placing units

A restore replaces every board. It starts from the map, then adds the heroes with their companions, then the artifacts and last the phantimals, which need enough heroes of their faction to be there first. At the end it repairs what single boards can't see, such as the same hero on two boards.

Loading one side does not replace the boards. It clears that side and places each unit as a visitor would, on its saved tile or a free one. The result counts as an ordinary unsaved change.

The boards remember which saved team they came from, so that Save knows what to update. A shared link opens as an unsaved team, since it is nobody's saved team. Loading a saved team over unsaved work asks for a second press.

## The saved library

A saved team holds the formation and nothing about the viewer: not which board was active, not which display switches were on. It is always written in one fixed order with empty parts left out, so two equal teams are equal as text. That one property answers several questions: whether the boards have unsaved changes, whether an imported team is already there, whether two devices hold the same version.

Two tabs can be open at once. Every change reads the stored library again first and then writes it, so a tab left open can't bring back an old copy of everything.

If the browser refuses to store something, the page keeps working from memory and says the save failed.

## Teams from earlier seasons

Seasonal units are numbered afresh each season, so an old team's numbers would name the wrong units. Every saved team records its season, and content from another season is dropped when the team is opened. The saved copy keeps it until the visitor saves again ([Building the Site](./BUILD.md#seasons)).

## Rosters

A roster decides two things: which heroes the pickers offer and the levels a hero starts with when placed. From then on the hero and its levels belong to the board. Changing a board never reaches the roster, and a saved team or a link never refers to one, so a team means the same thing to everyone who opens it.

## Drive sync

A visitor can keep their teams and rosters in step across devices through their own Google Drive. The browser's copy stays the one the site works from, and Drive holds a second.

Each sync compares three versions of every record: the one here, the one on Drive, and a note of how the record stood when the two last agreed. The note is what tells "added here" from "deleted there", which look the same without it. A change on one side carries over. A team changed on both sides is kept in both versions.

Drive can't refuse a save that overwrites another device's, and a sync trusts no device's clock. So nothing is treated as deleted only because it is missing, versions are ordered by counting edits instead of by time, and each entry lists the versions it was built on. A sync that would delete more than half of a library stops and asks first.

The rules are written down in `src/lib/sync/merge.ts`, beside the code that applies them.
