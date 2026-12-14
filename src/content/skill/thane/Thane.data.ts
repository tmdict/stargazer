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
  landingOwn: {
    numericLabel: { 30: 1, 33: 2, 34: 3, 39: 4, 42: 5, 40: 6 },
    highlight: [30],
    highlight3: [33, 34, 39, 42, 40],
    character: {
      thane: 4,
      rowan: 37,
    },
    arrows: [{ from: 4, to: 37 }],
  },
  landingLeft: {
    numericLabel: { 37: 1, 34: 2, 42: 3, 38: 4, 45: 5, 43: 6 },
    highlight: [37],
    highlight3: [34, 42, 38, 45, 43],
    character: {
      thane: 4,
      rowan: 40,
    },
    arrows: [{ from: 4, to: 40 }],
  },
  landingRight: {
    numericLabel: { 37: 1, 33: 2, 36: 3, 42: 4, 41: 5, 44: 6 },
    highlight: [37],
    highlight3: [33, 36, 42, 41, 44],
    character: {
      thane: 4,
      rowan: 39,
    },
    arrows: [{ from: 4, to: 39 }],
  },
  landingEnemyOwn: {
    numericLabel: { 16: 1, 12: 2, 13: 3, 6: 4, 7: 5, 4: 6 },
    highlight: [16],
    highlight3: [12, 13, 6, 7, 4],
    character: {
      thane: 42,
      rowan: 9,
    },
    arrows: [{ from: 42, to: 9 }],
  },
  landingEnemyLeft: {
    numericLabel: { 12: 1, 9: 2, 8: 3, 4: 4, 3: 5, 1: 6 },
    highlight: [12],
    highlight3: [9, 8, 4, 3, 1],
    character: {
      thane: 42,
      rowan: 6,
    },
    arrows: [{ from: 42, to: 6 }],
  },
  landingEnemyRight: {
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
