// scoring.js: what a banked word is worth in LETTER TIDE.
// Letter values, plus a length bonus, plus a tide bonus for a word that
// stretches across three or more columns before the tide takes them.

import { tileValue } from './letters.js';

export const TIDE_BONUS = 5;
export const TIDE_BONUS_MIN_COLS = 3;

/**
 * Score one banked word.
 * tiles: the picked tiles in path order. Returns { points, letters, lengthBonus, tideBonus }.
 */
export function scoreWord(tiles) {
  const letters = tiles.reduce((sum, tile) => sum + tileValue(tile), 0);
  const lengthBonus = Math.max(0, tiles.length - 2) * 2;
  const cols = new Set(tiles.map((t) => t.c));
  const tideBonus = cols.size >= TIDE_BONUS_MIN_COLS ? TIDE_BONUS : 0;
  return {
    points: letters + lengthBonus + tideBonus,
    letters,
    lengthBonus,
    tideBonus,
  };
}

/** One-line breakdown shown beside the word, e.g. "letters 9 + length 4 + tide 5". */
export function scoreBreakdown(result) {
  const parts = ['letters ' + result.letters];
  if (result.lengthBonus > 0) parts.push('length +' + result.lengthBonus);
  if (result.tideBonus > 0) parts.push('tide +' + result.tideBonus);
  return parts.join(' · ');
}
