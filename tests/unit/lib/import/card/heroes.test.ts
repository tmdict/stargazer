import { describe, expect, it } from 'vitest'

import { frameTrusted, paragonFromMatch, prepareFrameRefs } from '@/lib/import/card/frames'
import {
  assignUnique,
  buildHeroTable,
  decodeLearned,
  DESCRIPTOR_LENGTH,
  encodeLearned,
  heroDescriptor,
  rankHeroes,
} from '@/lib/import/card/heroes'
import type { HeroCandidate } from '@/lib/import/card/types'
import { cropResize } from '@/lib/import/core/image'
import type { RgbaImage } from '@/lib/import/core/types'
import {
  addLearnedIcon,
  dropLearnedIcon,
  parseLearnedIcons,
  serializeLearnedIcons,
} from '@/lib/import/learned'
import { buildImportHeroTable } from '@/lib/import/references'
import { createImage, fillRect } from '../../../fixtures/image'

const cand = (
  characterId: number,
  score: number,
  learned = false,
  costume = false,
): HeroCandidate => ({ characterId, score, learned, costume })

// A portrait with a distinct smooth pattern per hero: 180 × 248 art built from
// a few sinusoids, so resampling at different scales stays correlated.
const portrait = (seed: number): RgbaImage => {
  const img = createImage(180, 248)
  for (let y = 0; y < 248; y++) {
    for (let x = 0; x < 180; x++) {
      const i = (y * 180 + x) * 4
      img.data[i] = 128 + 100 * Math.sin(x / (7 + seed) + y / 11)
      img.data[i + 1] = 128 + 100 * Math.cos(y / (9 + seed * 2) - x / 13)
      img.data[i + 2] = 128 + 100 * Math.sin((x + y) / (5 + seed * 3))
      img.data[i + 3] = 255
    }
  }
  return img
}

const FACE = { x: 44, y: 60, w: 96, h: 72 }

// The portrait as a card shows it under a P4 frame's glow: white over the hair, and
// the frame's gold down its right edge.
const glowing = (image: RgbaImage): RgbaImage => {
  const card = { ...image, data: image.data.slice() }
  fillRect(card, FACE.x, FACE.y, FACE.w, 12, [255, 250, 255])
  fillRect(card, FACE.x + 90, FACE.y, 6, FACE.h, [225, 140, 40])
  return card
}

describe('assignUnique', () => {
  it('gives a hero read on two rows to the surer row and reports the pick first', () => {
    const rows = [
      [cand(7, 0.8), cand(9, 0.5)],
      [cand(7, 0.6), cand(3, 0.55)],
    ]
    const out = assignUnique(rows)
    expect(out[0]!.candidates[0]!.characterId).toBe(7)
    expect(out[0]!.margin).toBeCloseTo(0.3)
    expect(out[0]!.sure).toBe(true)
    expect(out[1]!.candidates[0]!.characterId).toBe(3)
    // Hero 7 is taken, so the row has no rival left and its score stands as the lead.
    expect(out[1]!.margin).toBeCloseTo(0.55)
  })

  it('keeps candidates under the floor as hints only', () => {
    const out = assignUnique([[cand(1, 0.2), cand(2, 0.1)]])
    expect(out[0]!.recognised).toBe(false)
    expect(out[0]!.candidates.map((c) => c.characterId)).toEqual([1, 2])
  })

  it('measures a learned pick against the best other hero, bundled or taught', () => {
    const out = assignUnique([[cand(5, 0.9, true), cand(5, 0.85), cand(6, 0.7)]])
    expect(out[0]!.candidates[0]!.learned).toBe(true)
    expect(out[0]!.margin).toBeCloseTo(0.2)

    const taught = assignUnique([[cand(5, 0.9, true), cand(6, 0.9, true), cand(7, 0.6)]])
    expect(taught[0]!.candidates[0]!.characterId).toBe(5)
    expect(taught[0]!.sure).toBe(false)
  })

  it('counting every rival, makes no cell sure by elimination alone', () => {
    // The first cell takes hero 7. The second's best hero left, 3, leads what remains
    // by far, but hero 7 scored higher on the second's own face.
    const rows = [
      [cand(7, 0.9), cand(9, 0.4)],
      [cand(7, 0.8), cand(3, 0.7), cand(4, 0.4)],
    ]
    const usual = assignUnique(rows)
    expect(usual[1]!.candidates[0]!.characterId).toBe(3)
    expect(usual[1]!.sure).toBe(true)
    const strict = assignUnique(rows, 'all')
    expect(strict[1]!.candidates[0]!.characterId).toBe(3)
    expect(strict[1]!.sure).toBe(false)
    expect(strict[0]!.sure).toBe(true)
  })

  // Bug: a hero with no picture in the references was named surely as another, Marcille
  // as Senea at a score of 0.69.
  it('leaves a weak match in doubt however far it leads', () => {
    expect(assignUnique([[cand(5, 0.69), cand(6, 0.4)]])[0]).toMatchObject({
      recognised: true,
      sure: false,
    })
  })

  it('holds a costume-backed pick to the higher bar', () => {
    expect(assignUnique([[cand(5, 0.8, false, true), cand(6, 0.68)]])[0]!.sure).toBe(false)
    expect(assignUnique([[cand(5, 0.8), cand(6, 0.68)]])[0]!.sure).toBe(true)
    expect(assignUnique([[cand(5, 0.8, false, true), cand(6, 0.6)]])[0]!.sure).toBe(true)
  })
})

describe('hero table', () => {
  it('recognises a face crop of a stored portrait', () => {
    const portraits = [1, 2, 3].map((id) => ({ characterId: id, image: portrait(id) }))
    const table = buildHeroTable(portraits)
    expect(table.ids.length).toBe(3 * 60)
    // The in-game card shows a head crop: take the same region from hero 2's art.
    const shot = portrait(2)
    const face = heroDescriptor(shot, { x: 44, y: 60, w: 96, h: 72 })
    const ranked = rankHeroes(table, [face])
    expect(ranked[0]!.characterId).toBe(2)
    expect(ranked[0]!.score).toBeGreaterThan(ranked[1]!.score + 0.1)
  })

  it("recognises a costume reference framed like the game's skin card", () => {
    // The card shows the same painting at 60% size, higher and centred, with a
    // margin around it, so the face falls outside the art grid's windows.
    const card = createImage(180, 248)
    card.data.fill(255)
    const small = cropResize(portrait(2), { x: 0, y: 0, w: 180, h: 248 }, 108, 149)
    for (let y = 0; y < 149; y++) {
      for (let x = 0; x < 108; x++) {
        const from = (y * 108 + x) * 4
        const to = ((y + 8) * 180 + x + 36) * 4
        card.data.set(small.data.subarray(from, from + 4), to)
      }
    }
    const table = buildHeroTable([
      { characterId: 1, image: portrait(1) },
      { characterId: 2, image: card, costume: true },
      { characterId: 3, image: portrait(3) },
    ])
    expect(table.ids.length).toBe(60 + 96 + 60)
    const face = heroDescriptor(portrait(2), { x: 44, y: 60, w: 96, h: 72 })
    const ranked = rankHeroes(table, [face])
    expect(ranked[0]!.characterId).toBe(2)
    expect(ranked[0]!.costume).toBe(true)
  })

  // Bug: under a P4 frame's glow, Satrana, Hepler and Marene read as heroes whose
  // portraits are pale or dark where the glow lies.
  it('ranks a card by the part of its face the glow and the frame leave clear', () => {
    // A stranger pale in the same places, its face only half like the hero's.
    const stranger = glowing(portrait(2))
    const other = portrait(3)
    for (let y = 72; y < 132; y++) {
      for (let x = 44; x < 134; x++) {
        const i = (y * 180 + x) * 4
        for (let c = 0; c < 3; c++) {
          stranger.data[i + c] = (stranger.data[i + c]! + other.data[i + c]!) / 2
        }
      }
    }
    const portraits = [
      { characterId: 1, image: stranger },
      { characterId: 2, image: portrait(2) },
    ]
    const table = buildImportHeroTable(portraits, [], [])
    const ranked = rankHeroes(table, [heroDescriptor(glowing(portrait(2)), FACE)])
    expect(ranked[0]!.characterId).toBe(2)
    expect(ranked[0]!.score).toBeGreaterThan(ranked[1]!.score + 0.1)
  })

  it('matches a face taught from a glowing card on a card without the glow', () => {
    const descriptor = encodeLearned(heroDescriptor(glowing(portrait(2)), FACE))
    const blank = { characterId: 2, image: createImage(180, 248) }
    const table = buildImportHeroTable([blank], [{ characterId: 2, descriptor, learnedAt: 1 }], [])
    expect(rankHeroes(table, [heroDescriptor(portrait(2), FACE)])[0]!.score).toBeGreaterThan(0.98)
  })

  it('keeps a stronger portrait match however many learned examples outrank it before refining', () => {
    const image = portrait(2)
    const portraits = [{ characterId: 2, image }]
    const face = heroDescriptor(image, { x: 44, y: 60, w: 96, h: 72 })
    const baseline = rankHeroes(buildHeroTable(portraits), [face])[0]!
    const learned = Array.from({ length: 70 }, (_, i) => {
      const example = face.map((value, j) => value + 0.01 * Math.sin((j + 1) * (i + 1)))
      const norm = Math.hypot(...example)
      return {
        characterId: 100 + i,
        descriptor: encodeLearned(example.map((value) => value / norm)),
        learnedAt: i,
      }
    })

    const ranked = rankHeroes(buildHeroTable(portraits, learned), [face])

    expect(baseline.characterId).toBe(2)
    expect(ranked[0]!.characterId).toBe(2)
    expect(ranked[0]!.score).toBeCloseTo(baseline.score)
    expect(ranked.slice(1).some((candidate) => candidate.learned)).toBe(true)
  })
})

describe('learned icon envelope', () => {
  it('round-trips a learned descriptor', () => {
    const v = new Float32Array(DESCRIPTOR_LENGTH).map((_, i) => Math.sin(i) * 0.2)
    const back = decodeLearned(encodeLearned(v))!
    expect(back.length).toBe(DESCRIPTOR_LENGTH)
    expect(back[1]! / 400).toBeCloseTo(v[1]!, 2)
    expect(decodeLearned('nope')).toBeNull()
  })

  const v = new Float32Array(DESCRIPTOR_LENGTH).fill(0.01)

  it('serialises, parses, drops a store with a different descriptor spec and skips malformed entries', () => {
    const icons = addLearnedIcon([], 80, v, 10)
    const raw = serializeLearnedIcons(icons)
    expect(parseLearnedIcons(raw)).toEqual(icons)
    expect(parseLearnedIcons(raw.replace('"box":[', '"box":[9,'))).toEqual([])
    const envelope = JSON.parse(raw)
    const malformed = [null, { ...envelope.icons[0], descriptor: 'invalid' }, ...envelope.icons]
    expect(parseLearnedIcons(JSON.stringify({ ...envelope, icons: malformed }))).toEqual(icons)
    expect(parseLearnedIcons('{')).toEqual([])
    expect(parseLearnedIcons(null)).toEqual([])
  })

  it('keeps the newest entries under the cap', () => {
    // A distinct face per lesson, since the same face taught again replaces
    // its earlier lesson rather than adding one.
    let icons: ReturnType<typeof addLearnedIcon> = []
    const cap = 100
    for (let i = 0; i <= cap; i++) {
      const face = new Float32Array(DESCRIPTOR_LENGTH)
      face[i] = 0.1
      icons = addLearnedIcon(icons, i, face, i)
    }
    expect(icons.length).toBe(cap)
    expect(icons[0]!.learnedAt).toBe(1)
  })

  it('replaces the lesson for a face taught again and takes one back', () => {
    const other = new Float32Array(DESCRIPTOR_LENGTH).fill(-0.01)
    let icons = addLearnedIcon([], 1, v, 1)
    icons = addLearnedIcon(icons, 2, other, 2)
    icons = addLearnedIcon(icons, 3, v, 3)
    expect(icons.map((i) => i.characterId)).toEqual([2, 3])
    expect(dropLearnedIcon(icons, v).map((i) => i.characterId)).toEqual([2])
    expect(dropLearnedIcon(icons, new Float32Array(DESCRIPTOR_LENGTH))).toEqual(icons)
  })
})

describe('paragonFromMatch', () => {
  const refs = prepareFrameRefs([createImage(280, 404)])
  const ref = refs[0]!

  it('flags low scores and close families', () => {
    expect(
      paragonFromMatch({
        ref,
        score: 0.7,
        box: { x: 0, y: 0, w: 1, h: 1 },
        perLevel: [0.7, 0.4, 0.4, 0.4, 0.4],
      }).sure,
    ).toBe(true)
    expect(
      paragonFromMatch({
        ref,
        score: 0.58,
        box: { x: 0, y: 0, w: 1, h: 1 },
        perLevel: [0.58, 0.5, 0.56, 0.4, 0.4],
      }).sure,
    ).toBe(false)
    expect(
      paragonFromMatch({
        ref,
        score: 0.42,
        box: { x: 0, y: 0, w: 1, h: 1 },
        perLevel: [0.42, 0.1, 0.1, 0.1, 0.1],
      }).sure,
    ).toBe(false)
  })

  it('flags a level close to the next whatever its score, the match still trusted', () => {
    const close = paragonFromMatch({
      ref,
      score: 0.714,
      box: { x: 0, y: 0, w: 1, h: 1 },
      perLevel: [0.714, 0.4, 0.4, 0.709, 0.4],
    })
    expect(close.sure).toBe(false)
    expect(frameTrusted(close)).toBe(true)
  })
})
