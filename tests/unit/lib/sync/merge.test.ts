import { beforeEach, describe, expect, it } from 'vitest'

import {
  mergeLibrary,
  type DeleteAnswer,
  type MergeOutcome,
  type MergeRules,
  type RemoteLibrary,
  type Seen,
} from '@/lib/sync/merge'

interface Doc {
  id: string
  name: string
  body: string
}

const RULES: MergeRules<Doc> = {
  cap: 6,
  content: (doc) => doc.body,
  joinKey: (doc) => doc.body,
}

const YEAR_MS = 365 * 24 * 60 * 60 * 1000

interface Device {
  local: Doc[]
  seen: Seen
}

let drive: RemoteLibrary<Doc>
let now: number

const device = (...local: Doc[]): Device => ({ local, seen: {} })
const doc = (id: string, name = id, body = '1'): Doc => ({ id, name, body })

/* One device's sync. `from` is the file as the device read it, which is older
 * than Drive's when another device saved in between. Like the real sync, it
 * saves to Drive only when the merge changed the file. */
const sync = (
  target: Device,
  {
    from = drive,
    bigDelete,
    removedBefore,
  }: { from?: RemoteLibrary<Doc>; bigDelete?: DeleteAnswer; removedBefore?: number } = {},
): MergeOutcome<Doc> => {
  const outcome = mergeLibrary(
    { local: target.local, seen: target.seen, remote: from, now, bigDelete, removedBefore },
    RULES,
  )
  if (outcome.status === 'merged') {
    target.local = outcome.records
    target.seen = outcome.seen
    if (outcome.remoteChanged) drive = outcome.remote
  }
  return outcome
}

const edit = (target: Device, id: string, patch: Partial<Doc>): void => {
  target.local = target.local.map((d) => (d.id === id ? { ...d, ...patch } : d))
}
const remove = (target: Device, ...ids: string[]): void => {
  target.local = target.local.filter((d) => !ids.includes(d.id))
}
const holds = (target: Device): string[] => target.local.map((d) => `${d.name}=${d.body}`).sort()

// Two devices that both hold a, b and x and agree with Drive.
const paired = (): [phone: Device, laptop: Device] => {
  const phone = device(doc('a'), doc('b'), doc('x'))
  const laptop = device()
  sync(phone)
  sync(laptop)
  return [phone, laptop]
}

beforeEach(() => {
  drive = { records: [], deleted: [], unread: [] }
  now = 1_000
})

describe('mergeLibrary', () => {
  it('carries an edit on one device to the other, then finds nothing to do', () => {
    const [phone, laptop] = paired()
    edit(phone, 'x', { body: '2' })

    expect(sync(phone)).toMatchObject({ remoteChanged: true })
    expect(drive.records.find((entry) => entry.record.id === 'x')?.rev).toBe(2)
    expect(sync(laptop)).toMatchObject({ remoteChanged: false, changes: { updated: 1 } })
    expect(holds(laptop)).toEqual(['a=1', 'b=1', 'x=2'])
    expect(sync(phone)).toMatchObject({ remoteChanged: false })
  })

  it('carries a delete to the other device, and the record does not come back', () => {
    const [phone, laptop] = paired()
    remove(laptop, 'x')

    sync(laptop)
    expect(sync(phone)).toMatchObject({ changes: { removed: 1 } })
    sync(laptop)
    sync(phone)
    expect(holds(phone)).toEqual(['a=1', 'b=1'])
    expect(holds(laptop)).toEqual(['a=1', 'b=1'])
  })

  it('keeps one record when both devices made the same change', () => {
    const [phone, laptop] = paired()
    edit(phone, 'x', { body: '2' })
    edit(laptop, 'x', { body: '2' })

    sync(phone)
    expect(sync(laptop)).toMatchObject({ changes: { conflicts: 0 } })
    expect(holds(laptop)).toEqual(['a=1', 'b=1', 'x=2'])
  })

  it.each([
    ['the rename', (phone: Device, laptop: Device) => [phone, laptop]],
    ['the edit', (phone: Device, laptop: Device) => [laptop, phone]],
  ])('joins a rename on one device with an edit on the other, %s syncing first', (_, order) => {
    const [phone, laptop] = paired()
    edit(phone, 'x', { name: 'renamed' })
    edit(laptop, 'x', { body: '2' })

    const [first, second] = order(phone, laptop) as [Device, Device]
    sync(first)
    sync(second)
    sync(first)
    expect(holds(phone)).toEqual(['a=1', 'b=1', 'renamed=2'])
    expect(holds(laptop)).toEqual(['a=1', 'b=1', 'renamed=2'])
  })

  it("keeps Drive's name when both devices renamed a record differently", () => {
    const [phone, laptop] = paired()
    edit(phone, 'x', { name: 'from phone' })
    edit(laptop, 'x', { name: 'from laptop' })

    sync(phone)
    sync(laptop)
    expect(holds(laptop)).toEqual(['a=1', 'b=1', 'from phone=1'])
  })

  it('keeps both versions when both devices changed the content differently', () => {
    const [phone, laptop] = paired()
    edit(phone, 'x', { body: '2' })
    edit(laptop, 'x', { body: '3' })

    sync(phone)
    expect(sync(laptop)).toMatchObject({ changes: { conflicts: 1 } })
    sync(phone)
    expect(holds(laptop)).toEqual(['a=1', 'b=1', 'x (other version)=3', 'x=2'])
    expect(holds(phone)).toEqual(holds(laptop))
    expect(laptop.local.find((d) => d.id === 'x')?.body).toBe('2')
  })

  it('keeps a record edited on one device and deleted on the other, whichever syncs first', () => {
    const [phone, laptop] = paired()
    remove(laptop, 'x')
    edit(phone, 'x', { body: '2' })
    sync(laptop)
    sync(phone)
    sync(laptop)
    expect(holds(laptop)).toEqual(['a=1', 'b=1', 'x=2'])

    remove(laptop, 'a')
    edit(phone, 'a', { body: '2' })
    sync(phone)
    sync(laptop)
    expect(holds(laptop)).toEqual(['a=2', 'b=1', 'x=2'])
    expect(holds(phone)).toEqual(holds(laptop))
  })

  // Drive cannot refuse a save over a file that changed since it was read.
  it('loses nothing when a device saves over a file another device just changed', () => {
    const [phone, laptop] = paired()
    const readByLaptop = drive
    phone.local.push(doc('y'))
    sync(phone)
    edit(laptop, 'x', { body: '2' })
    sync(laptop, { from: readByLaptop })
    expect(drive.records.map((entry) => entry.record.id)).not.toContain('y')

    sync(phone)
    sync(laptop)
    expect(holds(phone)).toEqual(['a=1', 'b=1', 'x=2', 'y=1'])
    expect(holds(laptop)).toEqual(holds(phone))
  })

  it('keeps both versions when a device saves its edit over another edit of the same record', () => {
    const [phone, laptop] = paired()
    const readByLaptop = drive
    edit(phone, 'x', { body: '2' })
    sync(phone)
    edit(laptop, 'x', { body: '3' })
    sync(laptop, { from: readByLaptop })

    expect(sync(phone)).toMatchObject({ changes: { conflicts: 1 } })
    sync(laptop)
    expect(holds(phone)).toEqual(['a=1', 'b=1', 'x (other version)=2', 'x=3'])
    expect(holds(laptop)).toEqual(holds(phone))
  })

  /* The laptop's later version has the higher count, but it was built on the
   * laptop's own edit, which had replaced the phone's on Drive. Taking it by
   * count alone loses the phone's edit without a word. */
  it("keeps this device's edit when another device saved over it and then went on", () => {
    const racing = (): [Device, Device] => {
      drive = { records: [], deleted: [], unread: [] }
      const [phone, laptop] = paired()
      const readByLaptop = drive
      edit(phone, 'x', { body: '2' })
      sync(phone)
      edit(laptop, 'x', { body: '3' })
      sync(laptop, { from: readByLaptop })
      return [phone, laptop]
    }

    let [phone, laptop] = racing()
    edit(laptop, 'x', { name: 'renamed' })
    sync(laptop)
    expect(sync(phone)).toMatchObject({ changes: { conflicts: 1 } })
    expect(holds(phone)).toEqual(['a=1', 'b=1', 'renamed=3', 'x (other version)=2'])
    ;[phone, laptop] = racing()
    remove(laptop, 'x')
    sync(laptop)
    sync(phone)
    expect(holds(phone)).toEqual(['a=1', 'b=1', 'x=2'])
    sync(laptop)
    expect(holds(laptop)).toEqual(holds(phone))
  })

  // The list of earlier versions is cut at a length, and old files hold none.
  it("takes Drive's later version when its list of earlier versions does not reach back", () => {
    const [phone, laptop] = paired()
    for (let body = 2; body <= 20; body++) {
      edit(laptop, 'x', { body: String(body) })
      sync(laptop)
    }
    expect(sync(phone)).toMatchObject({ changes: { conflicts: 0 } })
    expect(holds(phone)).toEqual(['a=1', 'b=1', 'x=20'])

    edit(phone, 'x', { body: '21' })
    sync(phone)
    drive = { ...drive, records: drive.records.map(({ rev, record }) => ({ rev, record })) }
    edit(phone, 'x', { body: '22' })
    sync(phone)
    sync(laptop)
    expect(holds(laptop)).toEqual(['a=1', 'b=1', 'x=22'])
  })

  it("combines two devices' libraries on a first sync and deletes nothing", () => {
    const phone = device(doc('p'), doc('same'), doc('shared', 'shared', '1'))
    const laptop = device(doc('l'), doc('same'), doc('shared', 'shared', '2'))

    sync(phone)
    expect(sync(laptop)).toMatchObject({ changes: { removed: 0, conflicts: 1 } })
    sync(phone)
    expect(holds(laptop)).toEqual(['l=1', 'p=1', 'same=1', 'shared (other version)=2', 'shared=1'])
    expect(holds(phone)).toEqual(holds(laptop))
  })

  it('joins a record never synced to the same record on Drive under another id', () => {
    const phone = device(doc('a1', 'Team', 'k'))
    const laptop = device(doc('b1', 'Team', 'k'), doc('b2', 'Other name', 'k'))

    sync(phone)
    expect(sync(laptop)).toMatchObject({ joined: new Map([['b1', 'a1']]), changes: { added: 0 } })
    expect(laptop.local.map((d) => d.id).sort()).toEqual(['a1', 'b2'])
    expect(drive.records).toHaveLength(2)
  })

  it('changes nothing when the combined library would pass the limit', () => {
    const phone = device(doc('p1'), doc('p2'), doc('p3'), doc('p4'))
    const laptop = device(doc('l1'), doc('l2'), doc('l3'))

    sync(phone)
    expect(sync(laptop)).toEqual({ status: 'over-limit', excess: 1 })
    expect(laptop.local).toHaveLength(3)
    expect(drive.records).toHaveLength(4)
  })

  it('asks before deleting more than half of the library, and uploads it again on "keep"', () => {
    const [phone, laptop] = paired()
    remove(laptop, 'a', 'b', 'x')
    sync(laptop)

    expect(sync(phone)).toEqual({ status: 'confirm-delete', count: 3, ids: ['a', 'b', 'x'] })
    expect(phone.local).toHaveLength(3)

    sync(phone, { bigDelete: { choice: 'keep', ids: ['a', 'b', 'x'] } })
    sync(laptop)
    expect(holds(phone)).toEqual(['a=1', 'b=1', 'x=1'])
    expect(holds(laptop)).toEqual(holds(phone))
  })

  it('deletes more than half of the library once told to', () => {
    const [phone, laptop] = paired()
    remove(laptop, 'a', 'b', 'x')
    sync(laptop)

    expect(sync(phone, { bigDelete: { choice: 'apply', ids: ['a', 'b', 'x'] } })).toMatchObject({
      changes: { removed: 3 },
    })
    expect(phone.local).toHaveLength(0)
  })

  it('asks again when the sync would delete a record the answer was not about', () => {
    const [phone, laptop] = paired()
    remove(laptop, 'a', 'b')
    sync(laptop)
    expect(sync(phone)).toMatchObject({ status: 'confirm-delete', ids: ['a', 'b'] })

    remove(laptop, 'x')
    sync(laptop)
    expect(sync(phone, { bigDelete: { choice: 'apply', ids: ['a', 'b'] } })).toMatchObject({
      status: 'confirm-delete',
      count: 3,
    })
    expect(phone.local).toHaveLength(3)
  })

  it('keeps what the visitor chose to keep after the library grew past the question', () => {
    const phone = device(doc('only'))
    const laptop = device()
    sync(phone)
    sync(laptop)
    remove(laptop, 'only')
    sync(laptop)
    expect(sync(phone)).toMatchObject({ status: 'confirm-delete', ids: ['only'] })

    phone.local.push(doc('new'), doc('newer'))
    sync(phone, { bigDelete: { choice: 'keep', ids: ['only'] } })
    expect(holds(phone)).toEqual(['new=1', 'newer=1', 'only=1'])
  })

  /* The save after "keep" never reached Drive. Under the record's earlier
   * note the next sync would find it unchanged beside Drive's marker, and with
   * a bigger library delete it without asking. */
  it('keeps what the visitor chose to keep when its save to Drive failed', () => {
    const phone = device(doc('only'))
    const laptop = device()
    sync(phone)
    sync(laptop)
    remove(laptop, 'only')
    sync(laptop)

    const kept = mergeLibrary(
      {
        local: phone.local,
        seen: phone.seen,
        remote: drive,
        now,
        bigDelete: { choice: 'keep', ids: ['only'] },
      },
      RULES,
    )
    if (kept.status !== 'merged') throw new Error(kept.status)
    phone.seen = kept.settled
    phone.local = [...kept.records, doc('new'), doc('newer')]

    sync(phone)
    expect(holds(phone)).toEqual(['new=1', 'newer=1', 'only=1'])
  })

  // Each half of a sync that started over deletes no more than half by itself.
  it('counts what a sync already deleted before it started over toward more than half', () => {
    const phone = device(doc('a'), doc('b'), doc('c'), doc('d'))
    const laptop = device()
    sync(phone)
    sync(laptop)
    remove(laptop, 'a', 'b')
    sync(laptop)
    expect(sync(phone)).toMatchObject({ changes: { removed: 2 } })

    remove(laptop, 'c')
    sync(laptop)
    expect(sync(phone, { removedBefore: 2 })).toMatchObject({
      status: 'confirm-delete',
      ids: ['c'],
    })
  })

  it('deletes nothing for a marker older than a year', () => {
    const [phone, laptop] = paired()
    remove(laptop, 'x')
    sync(laptop)

    now += YEAR_MS + 1
    sync(phone)
    expect(holds(phone)).toEqual(['a=1', 'b=1', 'x=1'])
    expect(drive.records.map((entry) => entry.record.id)).toContain('x')
  })

  it('keeps two records that share an id, here or on Drive, as two records', () => {
    const phone = device(doc('same', 'first', '1'), doc('same', 'second', '2'))
    sync(phone)
    expect(holds(phone)).toEqual(['first=1', 'second=2'])
    expect(drive.records).toHaveLength(2)

    drive = {
      records: [
        { rev: 1, record: doc('twin', 'one', '1') },
        { rev: 1, record: doc('twin', 'two', '2') },
      ],
      deleted: [],
      unread: [],
    }
    const laptop = device()
    sync(laptop)
    expect(holds(laptop)).toEqual(['one=1', 'two=2'])
  })

  // A plain object answers for "constructor" whether or not a note was stored.
  it('syncs a record whose id is the name of something every object has', () => {
    const phone = device(doc('constructor'), doc('__proto__'))
    expect(sync(phone)).toMatchObject({ remoteChanged: true })
    expect(drive.records.map((entry) => entry.rev)).toEqual([1, 1])
    expect(sync(phone)).toMatchObject({ remoteChanged: false })
  })

  it('drops a deleted marker after a year', () => {
    const [phone, laptop] = paired()
    remove(laptop, 'x')
    sync(laptop)
    sync(phone)

    edit(phone, 'a', { body: '2' })
    now += YEAR_MS
    sync(phone)
    expect(drive.deleted).toHaveLength(1)

    edit(phone, 'a', { body: '3' })
    now += 1
    sync(phone)
    expect(drive.deleted).toHaveLength(0)
  })

  it('leaves an entry it cannot read on Drive, and a record of the same id alone', () => {
    const unread = { rev: 4, record: { id: 'x', shape: 'from a later version' } }
    drive = { records: [], deleted: [], unread: [unread] }
    const phone = device(doc('x'), doc('n'))

    sync(phone)
    expect(drive.unread).toEqual([unread])
    expect(drive.records.map((entry) => entry.record.id)).toEqual(['n'])
    expect(holds(phone)).toEqual(['n=1', 'x=1'])
  })
})
