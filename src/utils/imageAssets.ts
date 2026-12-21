// The hero portraits' display variants. scripts/guideReports.ts resolves report
// placeholders from this module's imports alone, which keeps other variants of
// the same PNGs (imageLoader's matcher portraits) out of the reports. Its
// integration test copies this file on its own, so it takes no local imports.
const byName = (modules: Record<string, string>): Record<string, string> =>
  Object.fromEntries(
    Object.entries(modules).map(([file, url]) => [file.slice(file.lastIndexOf('/') + 1, -4), url]),
  )

// The 100px width sets the grid image export's resolution (FULL_DETAIL_RATIO).
// Phantimals, outfits and Honor Duel's creatures have the portraits' shape and
// take the same variant.
// Outfits share the portraits' folder under lib/characters/outfit.ts's naming
// rule, and a glob takes only literals, so the rule is repeated in each pattern
// and the query in each glob.
export const characterImages = byName(
  import.meta.glob<string>(
    [
      '@/pack/images/character/*.png',
      '@/pack/images/seasonal/phantimal/*.png',
      '@/pack/images/hd/creature/*.png',
      '!@/pack/images/character/*-skin[0-9]*.png',
    ],
    {
      query: { format: 'webp', quality: 80, w: 100, h: 135, fit: 'cover', position: 'bottom' },
      eager: true,
      import: 'default',
    },
  ),
)

// Keyed by file name (`<picture>-skin<N>`).
export const outfitImages = byName(
  import.meta.glob<string>('@/pack/images/character/*-skin[0-9]*.png', {
    query: { format: 'webp', quality: 80, w: 100, h: 135, fit: 'cover', position: 'bottom' },
    eager: true,
    import: 'default',
  }),
)

export const artifactImages = byName(
  import.meta.glob<string>(
    ['@/pack/images/artifact/*.png', '@/pack/images/seasonal/artifact/*.png'],
    {
      query: { format: 'webp', quality: 80, w: 100 },
      eager: true,
      import: 'default',
    },
  ),
)

// Shown at up to the tooltip's width, so they keep their own size.
export const keywordImages = byName(
  import.meta.glob<string>('@/pack/images/keyword/*.png', {
    query: { format: 'webp', quality: 80 },
    eager: true,
    import: 'default',
  }),
)

export const charmTypeImages = byName(
  import.meta.glob<string>('@/pack/images/seasonal/charm/*.png', {
    query: { format: 'webp', quality: 80, w: 100 },
    eager: true,
    import: 'default',
  }),
)

// The game's tier badges and weapon stars for the level picker, shown about
// 20px tall.
export const upgradeImages = byName(
  import.meta.glob<string>('@/pack/images/upgrade/*.png', {
    query: { format: 'webp', quality: 80, h: 48 },
    eager: true,
    import: 'default',
  }),
)
