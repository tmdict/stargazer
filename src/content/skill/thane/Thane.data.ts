export const gridStyles = {
  main: {
    numericLabel: {
      42: 1,
      45: 2,
      44: 3,
    },
    highlight: [9, 16, 23, 30, 37, 42],
    highlight2: [2, 7, 13, 20, 27, 34, 40, 45],
    highlight3: [1, 6, 12, 19, 26, 33, 39, 44],
    character: {
      thane: 4,
    },
  },
  landing: {
    numericLabel: { 30: 1, 33: 2, 34: 3, 39: 4, 42: 5, 40: 6 },
    highlight: [30],
    highlight3: [33, 34, 39, 42, 40],
    character: {
      thane: 4,
      rowan: 37,
    },
    arrows: [{ from: 4, to: 37 }],
  },
  landingEnemy: {
    numericLabel: { 9: 1, 13: 2, 4: 3, 10: 4, 5: 5, 2: 6 },
    highlight: [9],
    highlight3: [13, 4, 10, 5, 2],
    character: {
      thane: 42,
      rowan: 7,
    },
    arrows: [{ from: 42, to: 7 }],
  },
}
