import { describe, expect, it } from 'vitest'

import { countStars, readStars, type StarRow } from '@/lib/import/card/stars'
import { resample } from '@/lib/import/core/image'
import type { RgbaImage } from '@/lib/import/core/types'
import { CARD_STARS as ROW } from '@/lib/import/screens/result/layout'
import { fillRect } from '../../../fixtures/image'
import { frameWithStars, type Rgb } from '../../../fixtures/stars'

describe('readStars', () => {
  it('reads a full row and its colour family', () => {
    expect(readStars(...args(frameWithStars(6, [250, 210, 60])))).toMatchObject({
      full: true,
      family: 'gold',
      level: 2,
    })
    expect(readStars(...args(frameWithStars(6, [200, 150, 245])))).toMatchObject({
      full: true,
      family: 'purple',
      level: 1,
    })
    expect(readStars(...args(frameWithStars(6, [250, 90, 110])))).toMatchObject({
      full: true,
      family: 'red',
      level: 3,
    })
  })

  it('splits white rows by how warm they are', () => {
    expect(readStars(...args(frameWithStars(6, [225, 240, 250])))).toMatchObject({
      family: 'white',
      level: 0,
    })
    expect(readStars(...args(frameWithStars(6, [250, 200, 245])))).toMatchObject({
      family: 'white',
      level: 4,
    })
  })

  // A phone's JPEG can erase an R4 row's pink and leave its other colours:
  // each star yellow above and pale blue below.
  it('reads a rainbow row without pink as R4', () => {
    const f = frameWithStars(6, [250, 240, 170])
    const top = f.box.y + Math.round(f.box.h / 2) - ROW.above + 1
    for (let y = top + 3; y < top + 5; y++)
      for (let x = f.box.x; x < f.box.x + f.box.w; x++)
        if (f.shot.data[(y * f.shot.width + x) * 4] === 250)
          f.shot.data.set([190, 230, 250], (y * f.shot.width + x) * 4)
    expect(readStars(...args(f))).toMatchObject({ family: 'white', level: 4, sure: true })
  })

  // Guards the bug where a purple row under a bright frame, whose stars touch and hold
  // white pixels in the two middle ones alone, read as a row of two.
  it('reads a purple row with a little white in its middle stars as R1', () => {
    const f = frameWithStars(6, [180, 140, 245])
    const centre = f.box.x + f.box.w / 2 - ROW.left
    const top = f.box.y + Math.round(f.box.h / 2) - ROW.above
    for (const gap of [-2, -1, 0, 1, 2])
      fillRect(f.shot, Math.round(centre + gap * ROW.pitch) - 1, top + 3, 3, 2, [150, 115, 205])
    for (const star of [-0.5, 0.5])
      fillRect(f.shot, Math.round(centre + star * ROW.pitch) - 1, top + 2, 3, 3, [250, 250, 255])
    for (const y of [top - 4, top + 8]) fillRect(f.shot, f.box.x, y, f.box.w, 3, [250, 250, 250])
    expect(countStars(...args(f))).toMatchObject({ stars: 2, notFull: true })
    expect(readStars(...args(f))).toMatchObject({ family: 'purple', level: 1, sure: true })
  })

  // A gold frame arc or pink headwear over a white row's outer stars makes the row
  // lean warm, but its inner stars stay blue, as no rainbow star is.
  it('reads a white row with warm outer stars as R0', () => {
    const white: Rgb = [200, 225, 250]
    const arc: Rgb = [250, 225, 150]
    const pink: Rgb = [250, 200, 245]
    for (const tint of [arc, pink])
      expect(readStars(...args(withTintedEnds(white, tint)))).toMatchObject({
        family: 'white',
        level: 0,
        sure: true,
      })
  })

  // Found on hero lists: a row of four under a frame's gold arcs, as bright as stars
  // where a full row ends, read as a sure R0.
  it('is not sure of six stars when the two ends hold no white', () => {
    const white: Rgb = [200, 225, 250]
    const arc: Rgb = [250, 225, 150]
    expect(
      readStars(...args(frameWithStars(6, [arc, white, white, white, white, arc]))),
    ).toMatchObject({ level: -2, sure: false })
    // The same row with its stars warmed by a poor capture read as a sure R4.
    const warm: Rgb = [245, 244, 240]
    expect(readStars(...args(frameWithStars(6, [arc, warm, warm, warm, warm, arc])))).toMatchObject(
      { level: -2, sure: false },
    )
  })

  // On a small, heavily compressed copy of a result card an R0 row's blue fades to
  // grey, about as far from its own colour as from an R4 row's.
  it('is not sure of a white row that is neither warm nor blue', () => {
    expect(readStars(...args(frameWithStars(6, [235, 238, 240])))).toMatchObject({
      full: true,
      sure: false,
    })
  })

  // Found on compressed copies of result cards: a card's warm colours ran into its R0
  // stars and the row read as a sure R4.
  it('is not sure of R4 for a faintly warm row without pink', () => {
    expect(readStars(...args(frameWithStars(6, [240, 239, 238])))).toMatchObject({
      level: 4,
      sure: false,
    })
  })

  // Found on copies of result cards 600 pixels wide: heavier compression ran warm colours
  // into most of an R0 row's stars, not all, and the row read as a sure R4.
  it('is not sure of R4 for a row without pink whose stars are not all warm', () => {
    const warm: Rgb = [250, 246, 236]
    const cool: Rgb = [238, 240, 244]
    expect(
      readStars(...args(frameWithStars(6, [cool, warm, warm, warm, warm, cool]))),
    ).toMatchObject({ level: 4, sure: false })
  })

  // Found on result cards whose star row was looked for a pixel or two off its place:
  // a full row matched the picture of a row of five.
  it('leaves a full row off its places in doubt', () => {
    const { shot, box } = frameWithStars(6, [225, 240, 250])
    expect(readStars(shot, { ...box, x: box.x + 3 }, ROW)).toMatchObject({ sure: false })
  })

  // An R4 row whose stars' lilac lower edge falls inside the band: about 30% of
  // its bright pixels purple, short of an R1 row's.
  it('reads a rainbow row with a lilac lower edge as R4', () => {
    const f = frameWithStars(6, [250, 240, 170])
    const top = f.box.y + Math.round(f.box.h / 2) - ROW.above + 1
    for (let x = f.box.x; x < f.box.x + f.box.w; x++) {
      if (f.shot.data[(top * f.shot.width + x) * 4] !== 250) continue
      f.shot.data.set([250, 200, 245], ((top + 2) * f.shot.width + x) * 4)
      f.shot.data.set([215, 190, 245], ((top + 3) * f.shot.width + x) * 4)
      f.shot.data.set(x % 2 ? [215, 190, 245] : [190, 230, 250], ((top + 4) * f.shot.width + x) * 4)
    }
    expect(readStars(...args(f))).toMatchObject({ family: 'white', level: 4, sure: true })
  })

  // Headwear beside or over a row tints part of it: the row may read as another
  // level, but not surely.
  it('is not sure of a row that headwear tints in part', () => {
    const white: Rgb = [200, 225, 250]
    const purple: Rgb = [200, 150, 245]
    const pink: Rgb = [250, 200, 245]
    expect(readStars(...args(withTintedEnds(white, purple)))).toMatchObject({
      level: 0,
      sure: false,
    })
    // An R1 row with pink over its lower stars, about 30% purple.
    const f = frameWithStars(6, purple)
    const top = f.box.y + Math.round(f.box.h / 2) - ROW.above + 1
    for (let y = top + 1; y < top + 5; y++)
      for (let x = f.box.x; x < f.box.x + f.box.w; x++)
        if (f.shot.data[(y * f.shot.width + x) * 4] === 200 && (y > top + 1 || x % 2))
          f.shot.data.set(pink, (y * f.shot.width + x) * 4)
    expect(readStars(...args(f))).toMatchObject({ sure: false })
    // The same row with a gold frame arc over its outer stars' lower half, so
    // that it leans yellow.
    const arc: Rgb = [250, 225, 150]
    for (const k of [0, 5]) {
      const cx = Math.round(f.box.x + f.box.w / 2 - ROW.left + (k - 2.5) * ROW.pitch)
      for (let y = top + 2; y < top + 5; y++)
        for (let x = cx - 3; x <= cx + 3; x++) f.shot.data.set(arc, (y * f.shot.width + x) * 4)
    }
    expect(readStars(...args(f))).toMatchObject({ sure: false })
  })

  // A full row found two pixels off its places fails the full test, and counts of
  // bright pixels come out short on it.
  it('does not read a full row found two pixels off as surely short', () => {
    for (const colour of [
      [225, 240, 250],
      [250, 235, 225],
    ] satisfies Rgb[]) {
      const six = frameWithStars(6, colour)
      const read = readStars(six.shot, { ...six.box, x: six.box.x - 2 }, ROW)
      expect(read.sure && read.level < 0).toBe(false)
    }
  })

  // The winged P4 frame's white wings sit just above its star row and are
  // brighter than it.
  it('reads the row where the card puts it, not a brighter band above it', () => {
    const f = frameWithStars(6, [250, 90, 110])
    for (let y = f.box.y + 2; y < f.box.y + 9; y++)
      for (let x = f.box.x; x < f.box.x + f.box.w; x++)
        f.shot.data.set([245, 245, 250], (y * f.shot.width + x) * 4)
    expect(readStars(...args(f))).toMatchObject({ full: true, family: 'red', level: 3 })
  })

  // Five stars, an unrefined hero's fullest row, under a hat or hair that
  // tints it pink.
  it("reads a row of five as five stars, for review when it is a refined family's colour", () => {
    expect(readStars(...args(frameWithStars(5, [225, 240, 250])))).toMatchObject({
      full: false,
      level: -1,
      sure: true,
    })
    expect(readStars(...args(frameWithStars(5, [250, 200, 245])))).toMatchObject({
      full: false,
      level: -1,
      sure: false,
    })
  })

  it('counts rows of one to five', () => {
    for (const count of [2, 3, 4, 5])
      expect(readStars(...args(frameWithStars(count, [225, 240, 250])))).toMatchObject({
        full: false,
        level: count - 6,
        sure: true,
      })
    // A lone star could be a speck of art: counted, never sure.
    expect(readStars(...args(frameWithStars(1, [225, 240, 250])))).toMatchObject({
      level: -5,
      sure: false,
    })
  })

  // A small screenshot blurs a short row's stars into one another, which leaves the
  // count of bright pixels in doubt.
  it('settles a blurred short row by the picture of a star', () => {
    for (const count of [3, 5]) {
      const f = frameWithStars(count, [215, 235, 250])
      const shot = blurred(f.shot)
      expect(countStars(shot, f.box, ROW).sure).toBe(false)
      expect(readStars(shot, f.box, ROW)).toMatchObject({ level: count - 6, sure: true })
    }
  })

  // Found on a hero list: shimmering art where a row of four would put its outer
  // stars, beside a row of two, matched the picture of a star and read as a sure row
  // of four. A plain row's stars are all blue.
  it('leaves a row in doubt when art in the shape of a star is not its colour', () => {
    const star: Rgb = [215, 235, 250]
    const shimmer: Rgb = [250, 235, 220]
    const f = frameWithStars(4, [star, star, star, shimmer])
    expect(readStars(blurred(f.shot), f.box, ROW).sure).toBe(false)
    const plain = frameWithStars(4, star)
    expect(readStars(blurred(plain.shot), plain.box, ROW)).toMatchObject({ level: -2, sure: true })
  })

  // Found on a result card: pale art where a row of four would put its
  // outer stars, beside a row of two, read as a sure row of four. Art runs on
  // below the row, where a star ends.
  it('leaves a count in doubt when its outer stars run on below the row', () => {
    const white: Rgb = [225, 240, 250]
    const f = frameWithStars(2, white)
    const centre = f.box.x + f.box.w / 2 - ROW.left
    const top = f.box.y + Math.round(f.box.h / 2) - ROW.above + 1
    for (const side of [-1.5, 1.5])
      fillRect(f.shot, Math.round(centre + side * ROW.pitch) - 3, top, 7, 10, white)
    expect(readStars(...args(f))).toMatchObject({ level: -2, sure: false })
  })

  // Found on result cards: pale art where a row of four puts its outer stars, beside
  // a row of two and ending where a star does, read as a sure row of four. It holds
  // fewer star pixels than a star.
  it('leaves a count of four in doubt when its outer stars hold less than a star', () => {
    const white: Rgb = [225, 240, 250]
    const f = frameWithStars(2, white)
    const centre = f.box.x + f.box.w / 2 - ROW.left
    const top = f.box.y + Math.round(f.box.h / 2) - ROW.above + 1
    for (const side of [-1.5, 1.5])
      fillRect(f.shot, Math.round(centre + side * ROW.pitch) - 3, top, 7, 4, white)
    expect(readStars(...args(f))).toMatchObject({ level: -2, sure: false })
  })

  // Found on a compressed hero list: pale art beyond a row of four hid that its outer
  // stars stand out, and the row read as a sure row of two.
  it('leaves a count of two in doubt when whole stars stand beside it', () => {
    const white: Rgb = [225, 240, 250]
    const f = frameWithStars(4, white)
    const centre = f.box.x + f.box.w / 2 - ROW.left
    const top = f.box.y + Math.round(f.box.h / 2) - ROW.above
    for (const side of [-2, 2])
      fillRect(f.shot, Math.round(centre + side * ROW.pitch) - 1, top - 1, 3, 9, white)
    expect(countStars(...args(f))).toMatchObject({ stars: 2, sure: false })
  })

  // Found on a roster card: a row of two read as a sure row of six. Bright warm art
  // lit every place of a full row, and pale art stood out at one place beside the
  // stars, which left the count's number in doubt but not that the row is short.
  it('holds a count that is surely short of six against the full test, its number in doubt', () => {
    const f = frameWithStars(2, [225, 240, 250])
    const centre = f.box.x + f.box.w / 2 - ROW.left
    const top = f.box.y + Math.round(f.box.h / 2) - ROW.above
    for (let y = top - 1; y < top + 8; y++)
      for (let x = Math.round(centre + 1.25 * ROW.pitch); x <= f.box.x + f.box.w; x++)
        for (const xx of [x, Math.round(2 * centre) - x])
          f.shot.data.set([245, 215, 160], (y * f.shot.width + xx) * 4)
    fillRect(f.shot, Math.round(centre + 1.5 * ROW.pitch), top + 1, 2, 5, [225, 240, 250])
    expect(readStars(...args(f))).toMatchObject({ full: true, level: -4, sure: false })
  })

  // Found on a roster screenshot cut one pixel row shorter: a row of five whose one
  // outer star stood out and whose other did not read as a sure row of three.
  it('leaves a count in doubt when one outer star shows and its twin does not', () => {
    const f = frameWithStars(5, [225, 240, 250])
    const centre = f.box.x + f.box.w / 2 - ROW.left
    const top = f.box.y + Math.round(f.box.h / 2) - ROW.above + 1
    fillRect(f.shot, Math.round(centre - 2 * ROW.pitch) - 3, top, 7, 5, [70, 60, 50])
    expect(readStars(...args(f))).toMatchObject({ level: -3, sure: false })
  })

  // Found on roster cards: rows of two and four stars read as sure full
  // rows, bright warm art beyond the row lighting the outer places as much as a
  // star.
  it('counts a row of four beside bright art, in doubt with the full test', () => {
    const f = frameWithStars(4, [225, 240, 250])
    const centre = f.box.x + f.box.w / 2 - ROW.left
    const top = f.box.y + Math.round(f.box.h / 2) - ROW.above
    for (let y = top - 1; y < top + 8; y++)
      for (let x = Math.round(centre + 2.25 * ROW.pitch); x <= f.box.x + f.box.w; x++)
        for (const xx of [x, Math.round(2 * centre) - x])
          f.shot.data.set([245, 215, 160], (y * f.shot.width + xx) * 4)
    expect(readStars(...args(f))).toMatchObject({ full: true, level: -2, sure: false })
  })

  // The blue P4 frame's side pieces sit just beyond a full row's outer stars,
  // as bright as stars, and pink hair beside a row of five tints it.
  it('counts a row of five between bright side pieces', () => {
    const f = frameWithStars(5, [225, 240, 250])
    const centre = f.box.x + f.box.w / 2 - ROW.left
    const top = f.box.y + Math.round(f.box.h / 2) - ROW.above
    for (let y = top; y < top + 7; y++) {
      for (const x of [centre - 29, centre - 28, centre + 28, centre + 29])
        f.shot.data.set([170, 220, 250], (y * f.shot.width + x) * 4)
      for (const x of [centre - 21, centre - 20, centre + 20, centre + 21])
        f.shot.data.set([250, 110, 200], (y * f.shot.width + x) * 4)
    }
    expect(readStars(...args(f))).toMatchObject({ full: false, level: -1 })
  })

  // A sleep mask under a row of three: its pale top fills the row's lower
  // pixel rows from side to side, and its pink ears and folds rise beside the
  // stars, 15 and 21 px from the row's centre.
  it('counts a row of three over bright headwear', () => {
    const f = frameWithStars(3, [225, 240, 250])
    const centre = f.box.x + f.box.w / 2 - ROW.left
    const top = f.box.y + Math.round(f.box.h / 2) - ROW.above
    for (let x = f.box.x + 8; x < f.box.x + f.box.w - 8; x++) {
      for (let y = top + 5; y < top + 7; y++)
        f.shot.data.set([215, 190, 235], (y * f.shot.width + x) * 4)
      const off = Math.abs(x - centre)
      if (Math.abs(off - 15) <= 1 || Math.abs(off - 21) <= 1)
        for (let y = top + 1; y < top + 5; y++)
          f.shot.data.set([250, 160, 220], (y * f.shot.width + x) * 4)
    }
    expect(readStars(...args(f))).toMatchObject({ full: false, level: -3 })
  })

  // The paragon frame's gold arc crosses the row's ends, where a full row's
  // outer stars sit, and lights them about half as much as a star.
  it('counts a row of two between gold frame arcs', () => {
    const f = frameWithStars(2, [225, 240, 250])
    const centre = f.box.x + f.box.w / 2 - ROW.left
    const top = f.box.y + Math.round(f.box.h / 2) - ROW.above
    for (const end of [-1, 1]) {
      const x = Math.round(centre + end * 2.5 * ROW.pitch)
      for (let y = top; y < top + 7; y++)
        for (const xx of [x - 1, x]) f.shot.data.set([235, 160, 60], (y * f.shot.width + xx) * 4)
    }
    expect(readStars(...args(f))).toMatchObject({ full: false, level: -4 })
  })
})

// A full row whose end stars keep a white middle under a tint that covers their places.
const withTintedEnds = (colour: Rgb, tint: Rgb): ReturnType<typeof frameWithStars> => {
  const f = frameWithStars(6, colour)
  const centre = f.box.x + f.box.w / 2 - ROW.left
  const top = f.box.y + Math.round(f.box.h / 2) - ROW.above
  for (const side of [-2.5, 2.5]) {
    const x = Math.round(centre + side * ROW.pitch)
    fillRect(f.shot, x - 3, top, 7, 7, tint)
    fillRect(f.shot, x - 1, top + 2, 3, 3, colour)
  }
  return f
}

// The shot as a copy of 30% of its size shows it, enlarged again.
const blurred = (shot: RgbaImage): RgbaImage => {
  const { width: w, height: h } = shot
  const small = resample(shot, { x: 0, y: 0, w, h }, Math.round(w * 0.3), Math.round(h * 0.3))
  return resample(small, { x: 0, y: 0, w: small.width, h: small.height }, w, h)
}

const args = (
  f: ReturnType<typeof frameWithStars>,
): [RgbaImage, { x: number; y: number; w: number; h: number }, StarRow] => [f.shot, f.box, ROW]
