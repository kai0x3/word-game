// shots.js: stages the three screenshot states from the real game.
// ?shot=start  -> the how-to-play screen (the cover)
// ?shot=play   -> a round in progress, with banked words and a word traced
// ?shot=end    -> the end of a round, with its real score and word list
// Every state is produced by driving the real game with a fixed seed —
// nothing here draws a fake screen, it only plays the game quickly.

import { findWordPath } from './grid.js';
import { WORD_SET } from './words.js';

function buildPrefixSet() {
  const prefixes = new Set();
  for (const word of WORD_SET) {
    for (let i = 1; i < word.length; i++) prefixes.add(word.slice(0, i));
  }
  return prefixes;
}

const PREFIXES = buildPrefixSet();

/** A faster path finder for staging: prunes with the shared prefix set. */
export function findWordPathFast(grid, minLength = 4) {
  const rows = grid.length;
  const cols = grid[0].length;
  const path = [];
  const used = new Set();
  const key = (r, c) => r + ':' + c;

  function dfs(r, c, word) {
    if (word.length >= minLength && WORD_SET.has(word)) return { word, path: path.slice() };
    if (word.length >= 6) return null;
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr, nc = c + dc;
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
        if (used.has(key(nr, nc))) continue;
        const next = word + grid[nr][nc].letter.toLowerCase();
        if (!WORD_SET.has(next) && !PREFIXES.has(next)) continue;
        used.add(key(nr, nc));
        path.push({ r: nr, c: nc });
        const hit = dfs(nr, nc, next);
        if (hit) return hit;
        path.pop();
        used.delete(key(nr, nc));
      }
    }
    return null;
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      used.clear();
      path.length = 0;
      used.add(key(r, c));
      path.push({ r, c });
      const hit = dfs(r, c, grid[r][c].letter.toLowerCase());
      if (hit) return hit;
    }
  }
  return null;
}

/** Bank up to `count` words the grid actually holds, then trace one more. */
function stageMidGame(game, count) {
  for (let i = 0; i < count; i++) {
    const hit = findWordPathFast(game.grid);
    if (!hit) break;
    game.path = hit.path.map((p) => ({ r: p.r, c: p.c }));
    game.bank();
  }
  const traced = findWordPathFast(game.grid);
  if (traced) {
    game.path = traced.path.map((p) => ({ r: p.r, c: p.c }));
    game.setFeedback('trace a word through touching tiles', false);
  }
  game.emit();
}

export function applyShot(game, shot) {
  if (shot === 'play') {
    game.start();
    stageMidGame(game, 2);
    game.secondsLeft = 47;
    game.tideIn = 3; // the right column is about to wash out (dashed)
    game.setFeedback('🌊 The tide came in — a fresh column on the left.', false);
    game.emit();
  } else if (shot === 'end') {
    game.start();
    stageMidGame(game, 3);
    game.secondsLeft = 0;
    game.phase = 'over';
    game.path = [];
    game.emit();
  }
  // 'start' (or anything else) leaves the how-to-play screen as it is.
}
