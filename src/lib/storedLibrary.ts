/* A saved library as storage holds it: a plain array of records. A record that
 * does not validate is dropped alone, so one bad record never hides the rest. */

export interface StoredLibrary<T> {
  records: T[]
  // The stored value is missing or is not an array, so nothing is known of
  // what the library held.
  unreadable: boolean
}

export function readStoredLibrary<T>(
  raw: string | null,
  validate: (record: unknown) => T | null,
  label: string,
): StoredLibrary<T> {
  if (!raw) return { records: [], unreadable: true }
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return { records: [], unreadable: true }
  }
  if (!Array.isArray(parsed)) return { records: [], unreadable: true }
  const records: T[] = []
  for (const record of parsed) {
    let valid: T | null = null
    try {
      valid = validate(record)
    } catch {
      valid = null
    }
    if (valid) records.push(valid)
    else console.warn(`Dropping invalid ${label} record:`, record)
  }
  return { records, unreadable: false }
}
