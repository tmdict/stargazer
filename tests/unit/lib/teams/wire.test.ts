/* Contract tests for the wire-id registry. The mode table duplicates board
 * counts by hand (the file must stay a pure leaf), so these tests pin the ids
 * in use (a team mode's id is its board count) and keep the table complete
 * against the real TEAM_MODES data it mirrors. Map ids are the arena files'
 * own; here they only have to fit the wire field. The mode table grows only
 * for a new board count: an in-game mode on an existing count is a
 * TEAM_VARIANTS row and has no wire presence. The buff table is by hand too,
 * so a buff added to the site without an id fails here. */

import { describe, expect, it } from 'vitest'

import { BUFF_IDS } from '@/lib/mapModeLists'
import { MAPS } from '@/lib/maps'
import { TEAM_MODES } from '@/lib/teams/modes'
import { buffWireIdByKey, wireModeById, wireModeByKey } from '@/lib/teams/wire'

describe('wire registry', () => {
  it('pins the mode wire ids: arena plus exactly the TEAM_MODES board counts', () => {
    // Every id the 3-bit mode field can carry.
    const modes = Array.from({ length: 8 }, (_, id) => wireModeById(id)).filter(Boolean)
    expect(modes).toEqual([
      { wireId: 0, key: 'arena', boardCount: 1 },
      { wireId: 1, key: '1v1', boardCount: 1 },
      { wireId: 2, key: '2v2', boardCount: 2 },
      { wireId: 3, key: '3v3', boardCount: 3 },
      { wireId: 4, key: '4v4', boardCount: 4 },
      { wireId: 5, key: '5v5', boardCount: 5 },
    ])
    expect(modes.map((mode) => mode!.key)).toEqual(['arena', ...Object.keys(TEAM_MODES)])
  })

  it('covers every team mode with the real board count', () => {
    for (const [key, config] of Object.entries(TEAM_MODES)) {
      const wire = wireModeByKey(key)
      expect(wire, `mode ${key} missing from WIRE_MODES`).toBeDefined()
      expect(wire!.boardCount, `mode ${key} board count`).toBe(config.boardCount)
    }
  })

  it('keeps map ids inside their 6-bit wire field', () => {
    for (const [key, { id }] of Object.entries(MAPS)) {
      expect(id, `map ${key}`).toBeLessThan(64)
    }
  })

  it('gives every buff its own id inside the 6-bit wire field', () => {
    const ids = BUFF_IDS.map(buffWireIdByKey)
    expect(new Set(ids).size).toBe(ids.length)
    for (const [index, id] of ids.entries()) {
      expect(id, `buff ${BUFF_IDS[index]}`).toBeGreaterThan(0)
      expect(id).toBeLessThan(64)
    }
  })
})
