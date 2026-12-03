// letters.js: the letter bag, tile values and golden tiles for LETTER TIDE.
// Frequencies follow ordinary English; values follow a Scrabble-like ladder
// (common letters 1 point, rare letters up to 10).

export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1,
  M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8,
  Y: 4, Z: 10,
};

// One bag draw: a string where each letter appears about as often as in English.
const LETTER_BAG =
  "AAAAAAAAA" + "BB" + "CC" + "DDDD" + "EEEEEEEEEEEE" + "FF" + "GGG" + "HH" +
  "IIIIIIIII" + "J" + "K" + "LLLL" + "MM" + "NNNNNN" + "OOOOOOOO" + "PP" +
  "Q" + "RRRRRR" + "SSSSSS" + "TTTTTT" + "UUUU" + "VV" + "WW" + "X" +
  "YY" + "Z";

export const GOLDEN_CHANCE = 0.12;

/** Tiny seeded generator (mulberry32) so screenshot runs are reproducible. */
export function makeRandom(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Draw one fresh tile: a letter from the bag, sometimes golden (double value). */
export function drawTile(random) {
  const letter = LETTER_BAG[Math.floor(random() * LETTER_BAG.length)];
  return { letter, golden: random() < GOLDEN_CHANCE };
}

/** The point value of one tile, golden tiles counting double. */
export function tileValue(tile) {
  const base = LETTER_VALUES[tile.letter] ?? 1;
  return tile.golden ? base * 2 : base;
}
