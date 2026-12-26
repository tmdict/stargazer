/**
 * Shared palette for skill visual effects: targeting arrows, tile borders and
 * fills, and connection lines. Hues are referenced by name so a color shared
 * across characters stays identical and retunes in one place.
 * Each is a CSS variable with a value per look (variables.css), so an effect sets
 * it through `style`, never an SVG attribute, where var() doesn't resolve.
 */
export const SKILL_COLORS = {
  red: 'var(--skill-red)', // galahad, hepler, satrana, zandrok
  crimson: 'var(--skill-crimson)', // natsu, talene, tephesia
  rust: 'var(--skill-rust)', // elijah-lailah (one faction between)
  amber: 'var(--skill-amber)', // aliceth, dunlingr (spellbind), sherlock-holmes, taichi-agumon
  gold: 'var(--skill-gold)', // natsu, phantimal (spirit marks)
  green: 'var(--skill-green)', // bonnie, callan, daimon, isabella, nara, nerion, niru, shadewing, silvina, ulmus
  teal: 'var(--skill-teal)', // faramor, grezhul, ravion, thador
  blue: 'var(--skill-blue)', // cassadee, evie, himmel, hugin, thane
  sky: 'var(--skill-sky)', // elijah-lailah, estrilda, lorsan
  steel: 'var(--skill-steel)', // alna
  lavender: 'var(--skill-lavender)', // frieren
  purple: 'var(--skill-purple)', // aneva, gunnar, pandora, reinier, saida, vala
  lilac: 'var(--skill-lilac)', // dunlingr (curelock)
  orchid: 'var(--skill-orchid)', // kulu (breakable tiles), mehira
  slate: 'var(--skill-slate)', // kulu (demolition zone)
} as const
