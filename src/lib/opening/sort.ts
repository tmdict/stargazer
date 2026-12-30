/* A quicksort. Items that compare equal do not keep their order, and where they
 * end up can decide whom a skill picks. */
export function quickSort<T>(list: readonly T[], isBefore: (a: T, b: T) => boolean): T[] {
  const items = [...list]
  const swap = (a: number, b: number): void => {
    ;[items[a], items[b]] = [items[b]!, items[a]!]
  }
  const swapIfBefore = (later: number, earlier: number): boolean => {
    const wrong = isBefore(items[later]!, items[earlier]!)
    if (wrong) swap(later, earlier)
    return wrong
  }
  const sort = (first: number, last: number): void => {
    if (first >= last) return
    swapIfBefore(last, first)
    if (last - first === 1) return
    const middle = Math.floor((first + last + 2) / 2) - 1
    if (!swapIfBefore(middle, first)) swapIfBefore(last, middle)
    if (last - first === 2) return

    const pivot = items[middle]!
    swap(middle, last - 1)
    let up = first
    let down = last - 1
    for (;;) {
      do up++
      while (isBefore(items[up]!, pivot))
      do down--
      while (isBefore(pivot, items[down]!))
      if (down < up) break
      swap(up, down)
    }
    swap(last - 1, up)
    sort(first, up - 1)
    sort(up + 1, last)
  }
  sort(0, items.length - 1)
  return items
}
