// Site-wide viewport tiers (px). A tier is exported when script builds a
// matchMedia query from it (useBreakpoint, useNarrowViewport, SkillsBrowser,
// SkillSearchOverlay); CSS @media rules write the same numbers as literals
// (CSS can't reference these consts), and the two must match.
//
//   480 / 768   mobile / tablet
//   1220        two-column stack point (arena); the skill page's columns of
//               skills (SkillSections) and the glossary's columns of terms
//               (GuideGlossaryView); the board's desktop size
//   1280        desktop-chrome boundary (padding, gaps, font tuning)
//   1599        portrait and control sizes a step under those of wider screens
//   1600        the board's wide size
//
// Other widths (374, 420, 520, 640, 700, 720, 920, 1100, 1320, 1900) are local
// to the layouts that use them and are written there. GuideSlRulesView's 1101
// query pairs with the 1100 rule of its own layout.
export const MOBILE_MAX_WIDTH = 480
export const TABLET_MAX_WIDTH = 768
export const SPLIT_MIN_WIDTH = 1220
export const DESKTOP_MAX_WIDTH = 1599

export type Breakpoint = 'mobile' | 'tablet' | 'laptop' | 'desktop' | 'wide'

// The tiers where the side panel is a bottom sheet.
export const isNarrowBreakpoint = (breakpoint: Breakpoint): boolean =>
  breakpoint === 'mobile' || breakpoint === 'tablet'
