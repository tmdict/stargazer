# Screenshot Import

A visitor can build a team, a roster or a list of matchups from screenshots of the game. The screenshots are read on the visitor's own device and never leave it.

What makes it hard is that no two screenshots are alike. Players crop them, phones have different shapes, compression blurs them, and the game frames each hero's portrait a little differently.

## How it fits together

```
┌───────────────┐  files   ┌───────────────┐  pixels  ┌────────────────┐
│ Import window │─────────▶│ Engine        │─────────▶│ Reader         │
│ drop, review, │          │ sorts, queues │          │ one per screen,│
│ save          │◀─────────│               │◀─────────│ in a worker    │
└───────┬───────┘          └───────────────┘ readings └────────────────┘
        │ readings and the visitor's corrections
        ▼
┌───────────────┐   Save    ┌──────────────────┐
│ Plan          │──────────▶│ boards, roster   │
│ plain data    │           │ or matchups      │
└───────────────┘           └──────────────────┘
```

Each import has its own window and its own plan. The engine, the card reader and the reference pictures are shared, so a new kind of screen is one more reader on top of them.

## Finding the screen first

A reader looks for something its screen always has, such as the tabs over a result or the outline of a board, and measures everything else from there. Crops and phone shapes then stop mattering. Only after that does it compare pictures, to settle exact positions and to name a hero.

Nothing reads text. Every landmark is a shape, a color or a picture, so a reader does not depend on the game's language, though screens in other languages are less tested.

## Every answer says how sure it is

A hero, a level and an artifact are read from different parts of a card, and each comes with its own mark for whether it is sure. Doubt about a level never hides behind certainty about the hero.

The standard is that nothing wrong is ever marked as sure. A mistake may get through only as something the review asks about. A reader therefore asks once too often rather than once too little.

## Readings never change

A reading stays as it was made. A correction is stored beside it, and the plan is worked out again from both after every change. The result doesn't depend on which screenshot was read first, any edit can be undone, and removing a screenshot takes its corrections along.

The plan is plain data and touches nothing. Only Save changes the visitor's teams or rosters, and it uses the same placement code as every other way to fill a board ([Teams](./TEAMS.md)).

## Recognizing a hero

A face is reduced to a small grid of numbers that ignores overall tint and brightness, then compared with the same numbers for every known portrait. A pick has to be good in itself and clearly better than the next hero. The first condition matters because a hero the site has no picture of still looks most like somebody.

A correction teaches the browser that face, for every import in that browser. What is kept is the numbers, not the picture.

## Sides

The result screen always shows the viewing player as the ally, whichever half of the board they fought from, while a screenshot of a formation shows the real half. The import takes the halves from the formation and lets the visitor swap which player stands where, once for the whole match.

## Memory

Reading needs many reference pictures and several workers. They exist only while an import window is open. A phone may still run out of memory, so a worker that crashes is given up along with the screenshot it was reading, and the rest carry on.
