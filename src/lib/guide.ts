/* The guide's pages, one route each. Shared by the router, the SSG route list
 * (vite.config.ts) and the page meta: a page added here is pre-rendered and
 * needs a title, and the router names its view (router/routes.ts). Relative
 * import: vite.config.ts type-checks this file without the `@` alias. */

export type GuidePage = 'index' | 'upgrades' | 'mechanics' | 'factions' | 'damage' | 'glossary'

export const GUIDE_PAGES: readonly GuidePage[] = [
  'index',
  'upgrades',
  'mechanics',
  'factions',
  'damage',
  'glossary',
]

export const guidePath = (page: GuidePage): string =>
  page === 'index' ? '/guide' : `/guide/${page}`

/** A term's entry on the Glossary page. */
export const glossaryTermPath = (key: string): string => `${guidePath('glossary')}#${key}`

// The PvP team generator and Who Would Win?, beside the season reports,
// each pre-rendered with its heading alone (GuideSlView, GuideWwwView), the
// rules the generator places its heroes by, and the lists those rules read.
export const SL_GENERATOR_PATH = '/guide/pvp/generator'
export const SL_RULES_PATH = '/guide/pvp/generator/rules'
export const SL_LISTS_PATH = '/guide/pvp/generator/rules/lists'
export const WWW_PATH = '/guide/pvp/www'

// The Honor Duel shop calculator, pre-rendered with its heading alone
// (GuideHdShopView).
export const HD_SHOP_PATH = '/guide/hd/shop'
export const HD_SHOP_PROBABILITY_PATH = '/guide/hd/shop/probability'

// How heroes' skills, equipment and artifacts behave in Honor Duel, a part for
// each (GuideHdInteractionsView). A skill page links to its hero's part, and
// an item's details to the item's.
export const HD_INTERACTIONS_PATH = '/guide/hd/interactions'

export const TOTO_SITE_URL = 'https://honorduel.afkj.workers.dev/'
