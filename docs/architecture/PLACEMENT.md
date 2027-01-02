# Placement

The placement engine answers one question: where should this team stand on this map? It takes five heroes, their phantimal and their artifact, and finds the formation that gets the most out of their skills at the start of a battle. The team generator uses it to draw its boards and to judge how well a team suits a map, and the boards use it to explain why a unit stands well where it is.

Two things make it hard. A team has far too many formations to try them all while a visitor waits. And many formations are as good as each other, so the engine has to say how sure it is as well as pick one.

## Judging a formation

The engine plays no battles. It puts the team on a real board, lets the real skills run, and reads where each effect lands. This is the same skill code visitors see on their own boards, so the engine and the boards can't disagree about what a skill does. An effect the site draws no skill for names the tile it acts on instead.

What it wants from each effect is a rule in the data of the unit that has it: this buff should land on a damage dealer, this zone should cover as many enemy tiles as it can, this hero should stand near the back. A rule names an aim, a weight, and usually a list of heroes from best to worst.

A formation is judged in layers, and a lower layer only chooses among formations about equal in the one above:

1. Hard rules, which a formation must keep if the team can keep them at all.
2. Goals, each worth its weight times how much of it is met.
3. Leanings, which side each hero would rather stand toward.

Hard rules stand apart from the weights so that no number of small gains can outweigh one.

## Searching

The search starts from several random formations and improves each one: it takes the best single move or trade of two units, again and again, until nothing helps. Some goals need two units to move at once, so it also tries moving pairs. The engine can also try every formation, which is too slow for a page but lets the tests check the search.

The random starts come from the team and the map, so the same question always gets the same answer, whichever worker takes it.

## How sure it is

The engine collects the formations that are about as good as the best one. If a hero stands on the same tile in all of them, that tile matters. If the hero moves around among them, any of those tiles will do, and the page can say so.

The pick among equals goes to the formation that respects most leanings and does best against the enemy skills that have rules of their own.

## The phantimal comes last

A phantimal gives a mark to a hero near it, and no hero should leave its side of the board to catch one. So once the search has picked, the heroes stay where they are and the phantimal alone is tried again on every free tile. It moves only if that makes the formation better.

## Recorded formations

For some teams the PvP data already has a formation that players used on the map. The generator scores it with the same rules and shows it when it is about as good as the engine's own, or when its win record makes up the difference. A recorded formation that keeps fewer hard rules is never shown.

## Doing the work early

How well each known team suits each of the game's maps is worked out once, before the site is built, so a visit only does this work for a map the visitor edited. The results are used only while everything they were made from is the same, the rules, the skills and the maps included. Otherwise the browser does the work itself until they are made again. What a browser works out is kept for its next visit under the same condition.

The engine runs in a worker, with helpers that share the load.
