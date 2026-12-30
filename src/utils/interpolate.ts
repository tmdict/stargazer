import type { InspectTarget } from '@/lib/types/inspect'
import type { Team } from '@/lib/types/team'

// Unknown or typo'd `{key}` tokens are left as-is so they render visibly instead
// of collapsing to "undefined".
export function interpolate(text: string, vars: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (match, key) => (key in vars ? String(vars[key]) : match))
}

// A piece of a line: `marked` where the caller sets it apart, such as a name, a
// link where `to` names a page, and a unit's name in its side's colour where
// `team` names the side. `inspect` is what a popup shows of the page `to` names.
export type TextPart = {
  text: string
  marked?: boolean
  team?: Team
} & ({ to?: string; inspect?: undefined } | { to: string; inspect: InspectTarget })

// `text` in parts, with what stands between a pair of `**` marked.
export function boldParts(text: string): TextPart[] {
  return text.split('**').map((piece, i) => ({ text: piece, marked: i % 2 === 1 }))
}

// `text` in parts, each known `{key}` token replaced by the parts given for it,
// so what goes in can be styled apart from the words around it.
export function interpolateParts(
  text: string,
  vars: Record<string, readonly TextPart[]>,
): TextPart[] {
  return text.split(/(\{\w+\})/).flatMap((piece): TextPart[] => {
    const key = piece.match(/^\{(\w+)\}$/)?.[1]
    if (key !== undefined && key in vars) return [...vars[key]!]
    return piece ? [{ text: piece }] : []
  })
}
