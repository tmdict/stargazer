export const gridStyles = {
  main: {
    numericLabel: {
      42: 1,
      39: 2,
      33: 3,
      30: 4,
      34: 5,
      40: 6,
      44: 8,
      41: 9,
      36: 10,
      29: 11,
      26: 12,
      23: 13,
      27: 14,
      31: 15,
      38: 16,
      43: 17,
      45: 18,
    },
    highlight: [9, 37],
    highlight2: [30, 33, 34, 39, 40, 42],
    highlight3: [23, 26, 27, 29, 31, 36, 38, 41, 43, 44, 45],
    character: {
      silvina: 9,
    },
    imaginaryHexes: [
      {
        relativeToHex: 45,
        direction: 2 as const,
        label: 7,
      },
    ],
  },
  landingFrom9: {
    highlight: [42],
    character: {
      silvina: 9,
      rowan: 37,
    },
    arrows: [{ from: 9, to: 37 }],
  },
  landingFrom7: {
    highlight: [42],
    character: {
      silvina: 7,
      rowan: 37,
    },
    arrows: [{ from: 7, to: 37 }],
  },
  landingFrom6: {
    highlight: [42],
    character: {
      silvina: 6,
      rowan: 37,
    },
    arrows: [{ from: 6, to: 37 }],
  },
}
