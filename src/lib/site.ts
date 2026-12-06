/* The deployed origin for canonical and Open Graph URLs, and the site's own
 * title; imported by app code and the SSG build config so each value exists
 * once. */
export const SITE_ORIGIN = 'https://afkstargazer.com'
export const SITE_HOST = new URL(SITE_ORIGIN).host
export const SITE_TITLE = 'Stargazer | AFK Journey Team Builder & PvP Helper'
