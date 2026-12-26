/* What each protection keeps from a unit, in the Glossary's words. */

import type { Protection } from '@/lib/skills/utils/check'

export const CANNOT_BE_HURT: readonly Protection[] = ['invincible', 'immune']
export const CANNOT_BE_CONTROLLED: readonly Protection[] = ['invincible', 'immune', 'unaffected']
export const CANNOT_BE_MOVED: readonly Protection[] = [...CANNOT_BE_CONTROLLED, 'steadfast']
