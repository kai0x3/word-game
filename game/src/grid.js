// grid.js: the letter beach — building it, washing a column away, tracing words.
// The grid is ROWS x COLS tiles. The tide slides every column one step right:
// a fresh column washes in on the left and the old right-hand column is lost.

import { drawTile } from './letters.js';

export const ROWS = 6;
export const COLS = 7;

export function buildGrid(random) {
  const grid = [];
  for (let r = 0; r < ROWS; r++) {
    const row = [];
    for (let c = 0; c < COLS; c++) row.push(drawTile(random));
    grid.push(row);
  }
  return grid;
}

/** The tide comes in: new tiles on the left, the right column washes out to sea. */
export function tideAdvance(grid, random) {
  for (let r = 0; r < ROWS; r++) {
    grid[r].pop();
    grid[r].unshift(drawTile(random));
  }
  return grid;
}

/** Is (r2,c2) a neighbour of (r1,c1)? Diagonals count — a king's move. */
export function isNeighbour(r1, c1, r2, c2) {
  return Math.abs(r1 - r2) <= 1 && Math.abs(c1 - c2) <= 1 && !(r1 === r2 && c1 === c2);
}

export function cellKey(r, c) {
  return r + ':' + c;
}

/**
 * Find one wordbook word hiding in the grid, as a path of touching tiles.
 * Used to stage the "round in progress" screenshot; gameplay never calls it.
 * Depth-first search, longest word first, so the traced word reads well.
 */
export function findWordPath(grid, wordSet, minLength = 4) {
  const found = [];
  const rows = grid.length;
  const cols = grid[0].length;
  const path = [];
  const used = new Set();

  function dfs(r, c, word) {
    if (word.length >= minLength && wordSet.has(word)) {
      found.push({ word, path: path.slice() });
      return true;
    }
    if (word.length >= 6) return false;
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr, nc = c + dc;
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
        if (used.has(cellKey(nr, nc))) continue;
        const next = word + grid[nr][nc].letter.toLowerCase();
        // Prune: no wordbook word starts with this prefix.
        let any = false;
        for (const w of wordSet) {
          if (w.startsWith(next)) { any = true; break; }
        }
        if (!any) continue;
        used.add(cellKey(nr, nc));
        path.push({ r: nr, c: nc });
        if (dfs(nr, nc, next)) return true;
        path.pop();
        used.delete(cellKey(nr, nc));
      }
    }
    return false;
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      used.clear();
      path.length = 0;
      used.add(cellKey(r, c));
      path.push({ r, c });
      if (dfs(r, c, grid[r][c].letter.toLowerCase())) return found[0];
    }
  }
  return null;
}
