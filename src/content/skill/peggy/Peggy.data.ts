export const gridStyles = {
  order: {
    numericLabel: { 16: 1, 13: 2, 12: 3, 7: 4, 6: 5, 4: 6 },
    highlight: [16, 13],
    highlight3: [12, 7, 6, 4],
    character: {
      peggy: 9,
    },
  },
  kordanMap1: {
    map: 'arena1',
    numericLabel: { 23: 1, 20: 2 },
    highlight: [23, 20],
    character: { peggy: 16, kordan: 30 },
  },
  kordanMap3: {
    map: 'arena3',
    numericLabel: { 23: 1, 20: 2 },
    highlight: [23, 20],
    character: { peggy: 16, kordan: 30 },
  },
  kordanMap4Tile24: {
    map: 'arena4',
    numericLabel: { 31: 1, 28: 2 },
    highlight: [31, 28],
    character: { peggy: 24, kordan: 38 },
  },
  kordanMap4Tile28: {
    map: 'arena4',
    numericLabel: { 35: 1, 31: 2 },
    highlight: [35, 31],
    character: { peggy: 28, kordan: 38 },
  },
  kordanMap4Tile8Near: {
    map: 'arena4',
    numericLabel: { 15: 1, 12: 2 },
    highlight: [15, 12],
    character: { peggy: 8, kordan: 18 },
  },
  kordanMap4Tile8Far: {
    map: 'arena4',
    numericLabel: { 15: 1, 12: 2 },
    highlight: [15, 12],
    character: { peggy: 8, kordan: 22 },
  },
  kordanMap5Tile21: {
    map: 'arena5',
    numericLabel: { 28: 1, 24: 2 },
    highlight: [28, 24],
    character: { peggy: 21, kordan: 35 },
  },
  kordanMap5Tile16: {
    map: 'arena5',
    numericLabel: { 23: 1, 9: 2 },
    highlight: [23, 9],
    character: { peggy: 16, kordan: 30 },
  },
  kordanMap5Tile18: {
    map: 'arena5',
    numericLabel: { 25: 1, 22: 2 },
    highlight: [25, 22],
    character: { peggy: 18, kordan: 32 },
  },
  sideMap4: {
    map: 'arena4',
    numericLabel: { 31: 1, 27: 2 },
    highlight: [31, 27],
    highlight2: [21, 4, 1],
    highlight3: [18, 22, 25],
    character: {
      peggy: 24,
      rowan: 28,
    },
    arrows: [
      { from: 22, to: 27 },
      { from: 25, to: 27 },
      { from: 18, to: 27 },
      { from: 18, to: 4, crossed: true },
    ],
  },
  wallMap2: {
    map: 'arena2',
    numericLabel: { 15: 1, 12: 2 },
    character: {
      peggy: 8,
      rowan: 6,
      antandra: 3,
    },
  },
  wallMap2OneFree: {
    map: 'arena2',
    numericLabel: { 3: 1, 15: 2 },
    highlight: [3],
    character: {
      peggy: 8,
      rowan: 6,
    },
  },
}
