import { existsSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath, URL } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import { imagetools } from 'vite-imagetools'
import generateSitemap from 'vite-ssg-sitemap'

import { guideReports } from './scripts/guideReports.ts'
import { packModule } from './scripts/packModule.ts'
import {
  GUIDE_PAGES,
  guidePath,
  HD_INTERACTIONS_PATH,
  HD_SHOP_PATH,
  HD_SHOP_PROBABILITY_PATH,
  SL_GENERATOR_PATH,
  SL_LISTS_PATH,
  SL_RULES_PATH,
  WWW_PATH,
} from './src/lib/guide.ts'
import { helpPath } from './src/lib/help.ts'
import { NOT_FOUND_PATH, PRIVACY_PATH, SITE_ORIGIN, SITE_TITLE } from './src/lib/site.ts'
import { SKILL_KINDS, skillKindPath } from './src/lib/skillKinds.ts'
import { skillPath, skillTextPathIn } from './src/lib/skillPath.ts'
import { APP_LOCALES, isAppLocale, SKILL_LOCALES } from './src/lib/types/i18n.ts'
import { HIGHLIGHT_RE, splitHighlightToken } from './src/utils/textHighlight.ts'

// SSG Helpers

// Hero routes derive from the locale dirs: every (language, hero) file on
// disk gets a route. The optional `<HeroName>.vue` notes in
// src/content/skill/ are discovered at runtime via import.meta.glob; they
// don't gate routing.
const skillLocaleRoot = fileURLToPath(new URL('./src/pack/text/skill', import.meta.url))
const duelLocaleRoot = fileURLToPath(new URL('./src/pack/text/hd', import.meta.url))

// Any valid skill-text prefix (used to stamp <html lang> and to scope the
// description extraction to the pages of skill text: a hero's, under /skill/,
// and those that list a kind of unit or item, under /skills/).
const localePattern = SKILL_LOCALES.map((l) => l.code).join('|')
const LOCALE_PREFIX_RE = new RegExp(`^\\/(${localePattern})\\/`)
const SKILL_ROUTE_RE = new RegExp(`^\\/(${localePattern})\\/skills?\\/`)

/** Returns all routes to pre-render during SSG */
function getSSGRoutes(routerPaths: string[]): string[] {
  // Pre-render static HTML so canonical/meta are correct without JS.
  const routes: string[] = [
    '/',
    '/share',
    '/skills',
    '/teams',
    NOT_FOUND_PATH,
    PRIVACY_PATH,
    ...GUIDE_PAGES.map(guidePath),
    SL_GENERATOR_PATH,
    SL_RULES_PATH,
    SL_LISTS_PATH,
    WWW_PATH,
    HD_SHOP_PATH,
    HD_SHOP_PROBABILITY_PATH,
    HD_INTERACTIONS_PATH,
  ]

  // Whether the mode is in the pack is read as the router reads it
  // (HONOR_DUEL_IN_PACK). Each language then needs every file English has: a
  // page whose text is missing would be baked with a note in its place.
  const duelEnglish = join(duelLocaleRoot, 'en')
  const duelFiles = existsSync(join(duelEnglish, 'equipment.json')) ? readdirSync(duelEnglish) : []

  // Help exists only in the app locales.
  for (const locale of APP_LOCALES) routes.push(helpPath(locale))

  for (const { code } of SKILL_LOCALES) {
    const dir = join(skillLocaleRoot, code)
    const heroes = existsSync(dir)
      ? readdirSync(dir)
          // Underscore-prefixed files are per-language data, not hero pages.
          .filter((f) => f.endsWith('.json') && !f.startsWith('_'))
          .sort()
      : []
    // SKILL_LOCALES is the contract; a language without hero files would
    // silently ship a build whose menu and hreflang link to pages that don't
    // exist.
    if (!heroes.length) {
      throw new Error(`[ssg] no skill text for "${code}"; run npm run data`)
    }
    for (const f of heroes) routes.push(skillPath(code, f.replace(/\.json$/, '')))
    for (const { key, duel } of SKILL_KINDS) {
      if (!duel || duelFiles.length) routes.push(skillKindPath(code, key))
    }
    const missing = duelFiles.filter((file) => !existsSync(join(duelLocaleRoot, code, file)))
    if (missing.length) {
      throw new Error(`[ssg] no Honor Duel ${missing.join(', ')} for "${code}"; run npm run data`)
    }
  }

  // The host answers an address with no file as not found, while the dev and
  // preview servers still serve the app for it.
  const unbuilt = routerPaths.filter((path) => !/[:*]/.test(path) && !routes.includes(path))
  if (unbuilt.length) {
    throw new Error(`[ssg] routes missing from the pages to pre-render: ${unbuilt.join(', ')}`)
  }

  return routes
}

/** Extracts description from rendered page content's first 1-2 <p> tags */
function extractContentDescription(html: string): string | null {
  const articleMatch = html.match(/<article[^>]*>([\s\S]*?)<\/article>/)
  if (!articleMatch) return null

  // `<p` must be followed by whitespace or `>` so `<path>` (svg) doesn't match.
  // Only the skill's own text counts (SkillSection's `.skill-level-desc`): the
  // numbers line under a heading and a hero's notes are paragraphs too.
  const paragraphs = [...articleMatch[1].matchAll(/<p(\s[^>]*)?>([\s\S]*?)<\/p>/g)].filter((m) =>
    /\bskill-level-desc\b/.test(m[1] ?? ''),
  )
  if (paragraphs.length === 0) return null

  const text = paragraphs
    .slice(0, 2)
    .map((m) =>
      m[2]
        .replace(/<[^>]+>/g, '') // Strip HTML tags
        // Strip [[]] skill markers, dropping a keyword token's `|key` suffix
        .replace(HIGHLIGHT_RE, (_, inner: string) => splitHighlightToken(inner).label)
        .replace(/\s+/g, ' ')
        .trim(),
    )
    .join(' ')

  if (!text) return null
  if (text.length <= 150) return text

  // Cut at the last word boundary before 150 chars. Text written without spaces
  // between words (zh, ja) has at most a stray space after a label or a
  // sentence, which would leave almost nothing, so a space in the first half
  // is no boundary and the text cuts at 150.
  const cut = text.lastIndexOf(' ', 150)
  return text.slice(0, cut >= 75 ? cut : 150) + ' ...'
}

// The lazy text chunks are imported by the route guard only after the app
// bundle executes; preloading them on their own pages saves a round trip on cold
// loads (the primary path for shared/SEO links into skill pages). The build's
// own manifest names the chunk: file names are no guide, a dependency's
// `es-<hash>.js` sits beside the Spanish one.
let chunkManifest: Record<string, string[]> | null = null
function chunkHref(module: string): string | null {
  if (!chunkManifest) {
    const path = fileURLToPath(new URL('./dist/.vite/ssr-manifest.json', import.meta.url))
    const found = existsSync(path)
    if (!found) {
      console.warn('[ssg] no SSR manifest; skill pages get no preload tag for their text.')
    }
    chunkManifest = found
      ? (JSON.parse(readFileSync(path, 'utf8')) as Record<string, string[]>)
      : {}
  }
  return chunkManifest[module]?.[0] ?? null
}

// What a page of skill text waits for before it draws: its language, and for
// Honor Duel's items the mode's catalog and text.
function skillTextModules(route: string, code: string): string[] {
  const inEnglish = skillTextPathIn('en', route)
  const duel = SKILL_KINDS.some(({ key, duel }) => duel && skillKindPath('en', key) === inEnglish)
  return [
    `src/pack/text/skill/${code}/index.ts`,
    ...(duel
      ? [
          'src/utils/skillItemsDuel.ts',
          'src/utils/duelCatalog.ts',
          `src/pack/text/hd/${code}/index.ts`,
        ]
      : []),
  ]
}

/** Post-processes SSG-rendered pages: sets lang attribute and derives skill descriptions */
function processRenderedPage(route: string, html: string): string {
  // Mirrors the i18n store: the page in its prefix's language, the app around
  // it in the chrome locale, English where the prefix is a text-only language.
  const match = route.match(LOCALE_PREFIX_RE)
  if (match) {
    const chrome = isAppLocale(match[1]) ? match[1] : 'en'
    html = html
      .replace(/<html[^>]*>/, `<html lang="${match[1]}">`)
      .replace(/<body[^>]*>/, `<body lang="${chrome}">`)
  }

  const skillMatch = route.match(SKILL_ROUTE_RE)
  if (skillMatch) {
    const links = new Set(
      skillTextModules(route, skillMatch[1]).flatMap((module) => chunkHref(module) ?? []),
    )
    const tags = [...links].map((href) => `<link rel="modulepreload" crossorigin href="${href}">`)
    html = html.replace('</head>', `${tags.join('')}</head>`)
  }

  if (skillMatch) {
    const description = extractContentDescription(html)
    if (description) {
      const escaped = description.replace(/"/g, '&quot;')
      for (const [tag, attr] of [
        [/<meta name="description" content="[^"]*">/, 'name="description"'],
        [/<meta property="og:description" content="[^"]*">/, 'property="og:description"'],
      ] as const) {
        if (!tag.test(html)) {
          console.warn(
            `[ssg] no ${attr} tag to replace on ${route}; it keeps the template default.`,
          )
        }
        html = html.replace(tag, `<meta ${attr} content="${escaped}">`)
      }
    } else {
      console.warn(
        `[ssg] extractContentDescription found nothing on ${route}; meta description falling back to template default.`,
      )
    }
  }

  return html
}

// Vite Config

export default defineConfig({
  plugins: [
    vue(),
    imagetools(),
    guideReports(),
    {
      name: 'site-values',
      transformIndexHtml: {
        order: 'pre',
        handler: (html) =>
          html.replaceAll('%SITE_ORIGIN%', SITE_ORIGIN).replaceAll('%SITE_TITLE%', SITE_TITLE),
      },
    },
    packModule({
      name: 'formation-rules',
      entry: 'src/lib/pvp/data/formationRulesData.ts',
      run: 'formationRulesData',
      without: 'the Formation engine rules page shows no lists, leans or weights',
    }),
    packModule({
      name: 'sl-example',
      entry: 'src/lib/pvp/generator/example.ts',
      run: 'slExample',
      without: "the guide index's card for the PvP team generator shows no maps",
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    // Each skill-text language is one lazy chunk of text, and the largest is
    // over 1 MB before compression.
    chunkSizeWarningLimit: 1500,
    rolldownOptions: {
      output: {
        // The game gives some Honor Duel items the same picture. Equal files are
        // built as one, under either name, and the pages and the browser code are
        // built apart, so a name of their own could differ between the two.
        assetFileNames: ({ originalFileNames: [source = ''] }) =>
          /\/images\/hd\/(equipment|artifact)\//.test(source)
            ? 'assets/duel-item-[hash][extname]'
            : 'assets/[name]-[hash][extname]',
        // The entry's static imports load on every page, so one file holds
        // them. Split automatically they are dozens of small files, each a
        // request and a preload tag on every page, and pre-render time grows
        // with the square of a page's preload tags. The group includes the
        // entry itself, hence the entry's name.
        codeSplitting: {
          groups: [{ name: 'app', tags: ['$initial'] }],
        },
      },
    },
  },
  // The npm scripts start vite-ssg with NODE_ENV=production: it loads Vue before
  // Vite sets NODE_ENV, and Vue's development files keep every template comment in
  // the pages.
  // @ts-expect-error - vite-ssg extends config at runtime
  ssgOptions: {
    entry: 'src/main.ssg.ts', // Use SSG-specific entry
    script: 'async',
    formatting: 'minify',
    includedRoutes: getSSGRoutes,
    onPageRendered: processRenderedPage,
    onFinished() {
      generateSitemap({
        hostname: SITE_ORIGIN,
        changefreq: 'monthly',
        priority: 0.8,
        generateRobotsTxt: true,
        // The share-link shell and the not-found page, neither of them content,
        // and the Hero lists page, which only the Formation engine rules page
        // links to.
        exclude: ['/share', NOT_FOUND_PATH, SL_LISTS_PATH],
        // @ts-expect-error - vite-ssg-sitemap types do not allow disabling lastmod
        lastmod: '',
      })
      // The SSR manifest is input to the page rendering only. Left in dist/
      // the host publishes it, and it names every asset of a chunk once per
      // module of that chunk, which comes to tens of megabytes.
      rmSync(fileURLToPath(new URL('./dist/.vite', import.meta.url)), {
        recursive: true,
        force: true,
      })
    },
  },
})
