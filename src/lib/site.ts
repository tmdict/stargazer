/* The deployed origin for canonical and Open Graph URLs, the site's own title
 * and the address of its not-found page; imported by app code and the SSG
 * build config so each value exists once. */
export const SITE_ORIGIN = 'https://afkstargazer.com'
export const SITE_HOST = new URL(SITE_ORIGIN).host
export const SITE_TITLE = 'Stargazer | AFK Journey Team Builder & PvP Helper'
/** The page the build writes as `404.html`, which the host answers an unknown address with. */
export const NOT_FOUND_PATH = '/404'
/** The Privacy page. The site's Google sign-in setup names this address, so it stays where it is. */
export const PRIVACY_PATH = '/privacy'
