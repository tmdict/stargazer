/* What each protection keeps from a unit, in the Glossary's words. */

import type { Protection } from '@/lib/skills/utils/check'

export const CANNOT_BE_HURT: readonly Protection[] = ['invincible', 'immune']
// Whom a skill leaves out that looks for the tile near the most enemies, or lines
// enemies up.
export const CANNOT_BE_COUNTED: readonly Protection[] = [...CANNOT_BE_HURT, 'untargetable']
export const CANNOT_BE_CONTROLLED: readonly Protection[] = ['invincible', 'immune', 'unaffected']
export const CANNOT_BE_MOVED: readonly Protection[] = [...CANNOT_BE_CONTROLLED, 'steadfast']
