# Pre-Rendering

The production build uses vite-ssg to write static HTML for every crawlable page. In the browser `src/main.ts` mounts a plain app, which renders the page again in place of the baked HTML, so the baked HTML serves crawlers and the first paint. Content pages bake their bodies: the skill pages, the `/skills` hero list, the pages of phantimals, artifacts and Honor Duel items, the guide, the Help page and the Privacy page. The interactive pages, the Arena, `/share` and `/teams`, bake only their meta tags and the frame around the boards, so each still has its own canonical and resolves on direct navigation. Game state never enters the baked HTML.

The hard rule is that the client's first render must equal the baked HTML, or the page jumps when the app replaces it. Everything a pre-rendered view reads while rendering must therefore be synchronous and deterministic, or awaited before the render starts. Two parts of a page are exceptions:

- **The hero list on a skill page.** The picker repeated on every skill page would be most of each page and of the build's time, so the baked page holds its links as plain hero names in the page's language, and the browser draws the picker in their place.
- **The boards.** A board's size comes from the window, and its map, units and view from the visitor's browser or the link, so a baked board would be a wrong one. The baked Arena and Teams pages hold an empty place for it, which on the Arena has the flat board's height for each screen size, and the tallest it gets on a phone (`BREAKPOINT_SIZES` in `src/stores/grids.ts`), so that the controls below stay put. The baked `/share` page has not read its link, so it also leaves out the message about an invalid link and the backdrop that leads away from the page, and lets presses through to the top bar.

## How a build runs

```
  vite-ssg build
  │
  ├──▶ client build ──────────────────────▶ dist/assets/ (hashed chunks)
  │    guideReports plugin ───────────────▶ dist/guide/pvp/s<N>.html
  │
  ├──▶ SSR build, then per route ─────────▶ dist/**/*.html
  │    each getSSGRoutes path is rendered,
  │    then processRenderedPage (reads the manifest in dist/.vite/)
  │
  └──▶ onFinished: sitemap and robots.txt
       from every .html in dist/,
       then dist/.vite is removed
```

`npm run build` runs the data step, the type check and the pre-rendered build; `build:ssg` is the same without the type check. `build:spa` skips pre-rendering, and the dev server is SPA only. Both pre-rendered builds start vite-ssg with `NODE_ENV=production`: vite-ssg loads Vue before Vite sets `NODE_ENV`, Vue picks its development or production files when first loaded, and the development files keep the templates' comments in every page and script.

The client build puts the entry and everything it imports statically into one script file and one style file (`codeSplitting` in `vite.config.ts`). Every page loads all of that code, and split automatically it becomes dozens of small files, each a request and a preload tag on every page. The count matters to the build as well: vite-ssg searches a page's head before it adds each preload tag, so the time to render the pages grows with the square of the files a page preloads. Code imported on demand is split automatically.

A baked page names only the style files of the chunks that hold the components it rendered. A stylesheet that several views import on demand is usually among them, but when it lands in a chunk with only the scripts those views share, no baked page names it, and the pages open without its styles. `src/styles/columns.css`, which lays out the Formation engine rules and Hero lists pages, is such a case, so both entries, `src/main.ts` and `src/main.ssg.ts`, import it.

The client build also writes `dist/.vite/ssr-manifest.json`, which the page rendering reads. The build removes that folder when it finishes, because the host would publish it and the manifest names every asset of a chunk once for each module in that chunk.

`getSSGRoutes` (`vite.config.ts`) lists the pages. The skill pages come from the skill text: each hero with skill text in a language gets a page in that language, and each page of `SKILL_KINDS` (`src/lib/skillKinds.ts`) exists in every one. A `SKILL_LOCALES` row with no hero text, or without an Honor Duel text file that English has, fails the build, because that table also drives the globe menu and `hreflang`, and a silent skip would ship links to pages that do not exist. Guide pages come from `GUIDE_PAGES`, and the Help page from `APP_LOCALES`. The list also holds the Privacy page, at `PRIVACY_PATH`, and the not-found page, rendered once at `NOT_FOUND_PATH` (`src/lib/site.ts`), which vite-ssg writes as `dist/404.html`. A fixed route of the router that is missing from the list fails the build: the host would answer its address as not found, while the dev and preview servers still serve the app for it.

`processRenderedPage` stamps `<html lang>` from the URL prefix and `<body lang>` with the app locale the page was rendered in (English under a text-only prefix), the pair the i18n store keeps in the browser ([Architecture](../ARCHITECTURE.md)). On pages of skill text it also preloads the text's chunks and writes the meta description ([Skills](./SKILLS.md#skill-text-and-pages)). The chunk lookup reads the client build's manifest in `dist/.vite`, which works because vite-ssg finishes the client build before rendering.

`src/main.ssg.ts` and `src/router/index.ts` share `routes`, `scrollBehavior` and `installRouterGuards` from `src/router/routes.ts`, so the guard set cannot drift between the two entries. The skill-locale guard and how languages load are in [Skills](./SKILLS.md#loading-languages).

## Static input

The game-data store has two loaders with one body. `initializeContentData()` also runs during pre-rendering, and the skill browser and the guide's content views call it in setup so the hero list's crawlable links bake. `initializeData()` returns early during SSR, and the home, share and Teams views, the PvP team generator and Who Would Win? call it, which keeps game state out of the baked HTML. A control that hides when the game data is missing, such as Generate, checks `loadFailed` and not `dataLoaded`, which is also false on a baked page. Both loaders read deterministic glob imports, so the client's first render matches.

Any code touching `window`, `document`, `Image`, `matchMedia` or storage at module or setup scope checks `import.meta.env.SSR` first. Static content reads the data loaders directly instead of the store: `GridSnippet` resolves portraits through `loadCharacterImages()`, so a diagram renders the same with or without store state.

A page is baked once per path, so nothing from the query string is in its HTML. A page that reads its query or hash, such as the tag link on `/skills` ([Skills](./SKILLS.md#mechanic-links)), applies it after mount.

## Two locale axes

The skill-text locale is the URL prefix on pages of skill text, `/<code>/skill/...` and `/<code>/skills/...`, one of `SKILL_LOCALES`. The chrome locale is one of `APP_LOCALES` (en, ja, ko, zh). `splitLocalePath` (`src/utils/routeLocale.ts`) is the chrome classifier used by `useRouteLocale`, the `App.vue` store sync and `useLocaleSwitch`, and its prefix set must stay `APP_LOCALES`. A path whose prefix only names a skill-text language, such as `/fr/...`, then parses as unprefixed, so chrome is never pinned to a language without chrome strings.

A page whose prose is its content carries its language in its address: the pages of skill text, in every skill-text language, and Help, in every app locale. Every other page has one address and shows in the site language, and those with content to find in search, `/skills`, the guide pages, the PvP team generator and Who Would Win?, are pre-rendered in English.

`App.vue` watches the path and hands its app-locale prefix to `applyAddressLocale` (`src/stores/i18n.ts`), which sets the chrome locale without saving it, because following a shared `/zh/...` link must not overwrite the saved preference.

| Path                                            | Chrome locale                                          |
| ----------------------------------------------- | ------------------------------------------------------ |
| Help page, `/zh/help`                           | the prefix, since the page is written in that language |
| Skill page under an app locale, `/zh/skill/...` | the saved preference, else the prefix                  |
| Anything else, `/`, `/guide`, `/fr/skill/...`   | the saved preference, else the locale in use           |

A skill page's prefix names only its text, so a saved site language frames it as it frames the skill popup, and the prefix stands in for a visitor who has saved none, which is also how the page is pre-rendered. The last row is what returns a visitor to their saved language on leaving a Help page in another one. Saved preferences are read only after mount (`initializeSkillLocale`, `initializeLocale`), so the first render matches the baked HTML before text and link hrefs swap. `?lang=<app locale>` on an unprefixed URL (`?lang=en`, `?lang=ja`, `?lang=ko`, `?lang=zh`) is an external contract: it pins the chrome locale for the recipient and saves it. Picking a language on an unprefixed page writes the same `?lang=` into the address in place (`useLocaleSwitch`), so the address bar is that link and the pick adds no step for Back.

A visitor with nothing saved is given that link: the first navigation of a visit adds `?lang=` for the first of the browser's languages that is an app locale (`installFirstVisitLocale`, `src/composables/useLocaleSwitch.ts`), and the app reads it after mount like any other. This happens only where `?lang=` is read, on an address with no app-locale prefix. An English browser adds nothing, since the pages are pre-rendered in English.

## Head tags

vite-ssg creates its own unhead instance on the server and the client, and `src/main.ts` creates one from `@unhead/vue/client`. The root `@unhead/vue` range must stay within the range vite-ssg depends on, so npm installs one copy. A second copy would split the app's `useHead` calls from the server head.

`/share` sets its own title and canonical through `useHead`, `/skills` takes its head from `SKILLS_INDEX_HEAD` (`src/utils/contentMeta.ts`), and `/` sets only its title and keeps the other `index.html` defaults. The not-found page sets its title, a canonical of its own and `noindex`, since its own address answers as a found page.

A tab title starts with the page's own name, which is all a narrow tab shows. After it comes the game with the part of the site the page sits in, then the site: `Upgrades | AFK Journey Guide | Stargazer`. `tabTitle` and `SECTIONS` (`src/utils/contentMeta.ts`) write it for the guide, the tools and `/teams`, and `SKILLS_SECTION` holds the middle part of the title of a page of skill text in each of its languages. A tool page whose section already says part of its heading has a shorter name for the tab, its `<prefix>-title-short` text. The Arena, `/share`, Help, Privacy and the not-found page are about the site, so their titles name no section. The head writer reads a title from `index.html` as written and escapes it again, so every pre-rendered page sets its title through `useHead`. The build fills the site's address and title into `index.html` from `SITE_ORIGIN` and `SITE_TITLE` in `src/lib/site.ts`, the one place each is written.

## Chunk error recovery

A deploy purges the previous build's hashed chunks, so a stale tab's next lazy route import fails: the host answers the miss with the not-found page, which fails as a module script, and vue-router swallows the aborted navigation. `installChunkErrorRecovery` completes that navigation as a full page load onto the new build. It notes the route path in `sessionStorage` (`stargazer.chunk-recovery`, for example `"/teams"`) for the page load that follows, which takes the note and does not recover the same path again, so a persistent failure does not loop. A later page load has no note, so a tab open across several deploys recovers each time. `reloadOntoCurrentBuild` (`src/utils/chunkRecovery.ts`) does the reloading. Components fetched on first use through `defineLazyComponent` call it with the page's own address when their file fails to load.

## PvP reports

The `guideReports` plugin (`scripts/guideReports.ts`) turns each season's report template from the data pack into `dist/guide/pvp/s<N>.html`, which the host serves at `/guide/pvp/s<N>`. A report is a standalone page with its own styles and scripts. It sits outside Vue routing and the route list, and reaches the sitemap only because the sitemap scans the built HTML. The plugin runs only in the client production build, so a report URL does not resolve in the dev server.

A report shows another language from a `?lang=` link, which the host answers with the same file. The plugin therefore writes a canonical link into each report's head, naming `/guide/pvp/s<N>` on the site's origin, so search engines list that address for every language link.

Reports share the hashed images the app itself ships instead of embedding copies: the plugin fills in each image's address where a report names it.

The plugin takes images only from the imports of `src/utils/imageAssets.ts`, which holds the hero list's display variants, so other variants cut from the same PNGs stay out of the reports. That file must import nothing local, because its integration test copies it on its own. Each image module must carry exactly one `__VITE_ASSET__` reference, which the bundler resolves to the final file name. This leans on a Vite internal, which the plugin's integration test exercises.

The build fails when a report names an image the app does not ship, or when `guide/pvp/s<N>.html` is already present in `public/` or the bundle.

Each report comes with a summary, which the guide index shows as it comes: nothing here derives or edits its numbers. `PVP_SEASONS` (`src/content/pvp/seasons.ts`) finds the summaries newest first, so a new season needs no entry in the code.

The Formation engine rules page and the Hero lists page (`virtual:formation-rules`) show parts of the PvP data file worked out once per build by `packModule` (`scripts/packModule.ts`), so they are in the baked HTML and neither page loads the file. The guide index's card for the PvP team generator draws an example set made the same way (`virtual:sl-example`): the set the generator page gives for every hero at the top levels in the three-map mode on its default maps, worked out without the fit table.

## Hosting

The host serves `dist/` as static files first and applies `public/_redirects` to the rest. Redirects between host names, such as `www` to the canonical host, are set at the host. Retired paths redirect to their current pages, and a retired Chinese or Korean guide address keeps its language as `?lang=`. There is no catch-all rule: an address with no file gets `dist/404.html` with status 404, which is the host's own handling of a `404.html` at the root. That file is the not-found page, and the router shows the same view for an unknown path reached inside the app.

`public/_headers` caches `/assets/*` as `immutable` for a year, since hashed output never changes behind a URL. Unhashed files keep the host's revalidate default. `/site.webmanifest` gets an explicit `application/manifest+json` type, so that it does not depend on the host's mapping for that extension.

## Related documentation

- [Skills](./SKILLS.md#skill-text-and-pages): skill locale chunks, the warm-up guard and skill page meta
- [URL Serialization](./URL_SERIALIZATION.md): the `?g=` payload decoded after mount
