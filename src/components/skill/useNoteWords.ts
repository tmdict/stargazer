import shared from '@/content/rule/shared.json'
import type { SkillLocale } from '@/lib/types/i18n'
import { useNoteLang } from './snippetKeys'

type NoteText = Record<SkillLocale, string>
type NoteWords<K extends string> = Readonly<Record<K, NoteText>>
type SharedKey = keyof typeof shared

const SHARED: NoteWords<SharedKey> = shared

/** The words of a note, by name, in the language the note shows in: those of
 * its own file and those every note shares. */
export function useNoteWords<K extends string = never>(
  words?: NoteWords<K>,
): (key: K | SharedKey) => string {
  const lang = useNoteLang()
  const all: Record<string, NoteText> = { ...SHARED, ...words }
  return (key) => all[key]![lang.value]
}
