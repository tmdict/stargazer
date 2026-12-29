/* The skill text of a phantimal, an artifact, a piece of Honor Duel equipment
 * or a creature as the rows it is read in, for its popup and its page. */

import type { ItemPin } from '@/lib/types/skill'

type EffectText = { levels: readonly string[] } | { description: string }

export type ItemText = { name: string } & (
  EffectText | { skills: readonly ({ name: string } & EffectText)[] }
)

export interface ItemTextPart {
  heading?: string
  levels: { level: number; description: string }[]
}

// Level 1 is the base effect, 2+ are upgrades. A level whose text repeats the
// one before it adds no effect of its own, so it is left out.
const levelRows = (effect: EffectText): ItemTextPart['levels'] => {
  const texts = 'levels' in effect ? effect.levels : [effect.description]
  return texts
    .map((description, i) => ({ level: i + 1, description }))
    .filter((row, i) => i === 0 || row.description !== texts[i - 1])
}

/** A part for each skill, or one for an item that is a single effect. Empty
 * while the data pack holds no text for it. */
export function itemTextParts(text: ItemText | undefined): ItemTextPart[] {
  if (!text) return []
  if ('skills' in text)
    return text.skills.map((skill) => ({ heading: skill.name, levels: levelRows(skill) }))
  const levels = levelRows(text)
  return levels.length > 0 ? [{ levels }] : []
}

/** The part of the text a tag's place is in. */
export const partAt = (parts: readonly ItemTextPart[], pin: ItemPin): ItemTextPart | undefined =>
  parts[pin === 'level' ? 0 : Number(pin.slice('skill'.length)) - 1]
