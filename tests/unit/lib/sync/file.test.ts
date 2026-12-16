import { describe, expect, it } from 'vitest'

import { ATTR_PARAGON } from '@/lib/characters/attributes'
import type { Roster } from '@/lib/rosters'
import { parseSyncFile, ROSTERS_SYNC, serializeSyncFile } from '@/lib/sync/file'

const roster: Roster = {
  id: 'a',
  name: 'Main account',
  heroes: { 43: { [ATTR_PARAGON]: 4 } },
  createdAt: 1,
  updatedAt: 2,
}

const file = (fields: Record<string, unknown>): string =>
  JSON.stringify({ app: 'stargazer', kind: 'rosters-sync', records: [], deleted: [], ...fields })

describe('parseSyncFile', () => {
  it("rejects a file that is not this library's sync file", () => {
    expect(parseSyncFile('not json', ROSTERS_SYNC)).toBeNull()
    expect(parseSyncFile(file({ kind: 'saved-teams-sync' }), ROSTERS_SYNC)).toBeNull()
    expect(parseSyncFile(file({ deleted: undefined }), ROSTERS_SYNC)).toBeNull()
  })

  /* A browser on an older version of the site reads less than a newer one
   * wrote. Saving the file for some other record must not strip that. */
  it('writes back as it came what it cannot read, or reads only in part', () => {
    const readInPart = { rev: 3, record: { ...roster, fromLaterVersion: true } }
    const unreadable = { rev: 2, record: { ...roster, id: 'b', heroes: 'packed' } }
    const noCount = { record: roster }
    const raw = file({
      records: [readInPart, unreadable, noCount],
      deleted: [{ id: 'gone', rev: 2, at: 5 }, { id: 'bad' }],
    })

    const remote = parseSyncFile(raw, ROSTERS_SYNC)!
    expect(remote.records.map((entry) => entry.record)).toEqual([roster])
    expect(remote.deleted).toEqual([{ id: 'gone', rev: 2, at: 5 }])
    expect(JSON.parse(serializeSyncFile(ROSTERS_SYNC.kind, remote))).toEqual({
      app: 'stargazer',
      kind: 'rosters-sync',
      records: [readInPart, unreadable, noCount],
      deleted: [{ id: 'gone', rev: 2, at: 5 }],
    })
  })

  // Without the lists every merge falls back to taking Drive's later version.
  it('reads and writes the list of versions an entry or a marker was built on', () => {
    const tooLong = Array.from({ length: 17 }, () => '0badc0de')
    const raw = file({
      records: [
        { rev: 3, past: ['9f2c1a7b', ''], record: roster },
        { rev: 2, past: tooLong, record: { ...roster, id: 'b' } },
      ],
      deleted: [
        { id: 'gone', rev: 2, past: ['51d0c3aa'], at: 5 },
        { id: 'old', rev: 4, past: tooLong, at: 5 },
      ],
    })

    const remote = parseSyncFile(raw, ROSTERS_SYNC)!
    expect(remote.records.map((entry) => entry.past)).toEqual([['9f2c1a7b', '']])
    expect(remote.unread).toHaveLength(1)
    expect(remote.deleted).toEqual([
      { id: 'gone', rev: 2, past: ['51d0c3aa'], at: 5 },
      { id: 'old', rev: 4, at: 5 },
    ])

    const written = serializeSyncFile(ROSTERS_SYNC.kind, {
      records: [{ rev: 4, past: ['9f2c1a7b'], record: roster }],
      deleted: [],
      unread: [],
    })
    expect(JSON.parse(written).records).toEqual([{ rev: 4, past: ['9f2c1a7b'], record: roster }])
  })
})
