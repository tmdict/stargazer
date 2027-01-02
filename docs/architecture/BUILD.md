# Building the Site

The site is a set of static files. Every page is rendered to HTML when the site is built, for search engines and for the first thing a visitor sees, and the app then takes over in the browser.

Two things make it hard. The page a visitor first sees was made before anyone knew their screen, language or saved teams. And the game's content arrives on its own schedule, sometimes weeks after the code that shows it.

## How a build runs

```
  data pack ───▶ data step ───▶ client build ───▶ page rendering ───▶ dist/
  (pictures,     copies what    scripts, styles   one HTML file       │
   text, PvP)    the app uses   and pictures      for each address    ▼
                                                                  sitemap
```

The list of addresses comes from the data, so a hero with skill text in a language gets a page in that language. The build stops when something is missing that would leave visitors with a broken link, such as a language that is offered but has no text. For what is expected to arrive later, it only prints a note.

PvP reports are whole pages of their own. A build step writes them straight into the result, outside the app.

## The first render must match

When the app starts, it draws the page again in place of the built HTML. If the two differ, the page visibly jumps. Anything a page reads while rendering must therefore be the same on the build machine and in every browser. What depends on the visitor, such as saved settings, the address's query or the size of the window, is read only after the page has started.

Boards are the clearest case. Their size and content depend entirely on the visitor, so a built page leaves an empty place for the board.

## Content from the data pack

The game's pictures, text and PvP data are not in this repository. They come in a data pack, and this repository records which version of it a build uses. Without the pack the app still runs, with plain portraits and no skill text, which is enough to work on most of the code.

The pack and the code are versioned apart, so the two can disagree. The app treats missing content as normal: a list shows a thing by name alone or leaves it out, and a popup says its text is not there yet.

Content is split into files a page asks for when it needs them. A visitor who reads one language downloads one language, and a visitor who never opens a mode downloads nothing of it.

## Seasons

Phantimals, seasonal artifacts and charms change with each game season. Two facts shape how they are handled.

Their numbers start again every season, so a number alone can't say which unit it means. Saved teams therefore record their season, and seasonal content from another season is dropped when a team is read. Links carry no season: an old link shows whatever has that number today, which is accepted because links are meant to be short-lived.

A new season's text often arrives weeks after the season starts. The site can ship names, pictures and numbers first, the text when it comes, and each unit's targeting once it is understood. Nothing waits for the slowest part.

The current season is the newest one in the data, never a date, so the site changes season when it is deployed.

## Addresses and languages

Pages whose text is the point, the skill pages and Help, have one address for each language, so that each can be found in search. Every other page has one address and appears in the visitor's own language once it starts.

Opening one of those addresses in another language does not change the visitor's saved choice. A link that names a site language with `?lang=` does, and the site writes that link itself when a visitor picks a language ([Saved Data and Links](./SAVED_DATA.md#page-addresses)).

## After a deploy

File names contain a hash of their content, so browsers can keep them forever, and a deploy removes the old ones. A tab that was open during a deploy then asks for files that no longer exist. The app notices and loads the page fresh once. If that fails too, it stops, so that a real fault can't make the page reload forever.

An address with no page gets the not-found page with a proper error status. There is no catch-all rule that answers every address with the app.
