// A link clicked with a modifier key opens in another tab or window, and the
// page it was clicked on keeps the choice it had.
export const opensElsewhere = (e: MouseEvent): boolean =>
  e.metaKey || e.ctrlKey || e.shiftKey || e.altKey

// A click on a link that the page answers itself, unless it opens elsewhere.
export const answerLink = (e: MouseEvent, answer: () => void): void => {
  if (opensElsewhere(e)) return
  e.preventDefault()
  answer()
}
