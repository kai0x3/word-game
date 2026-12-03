// game.js: the round itself — state, selection, banking, tide and timer.
// One round is 90 seconds. The tide advances every 10 seconds. The player
// traces words through touching tiles and banks them for points.

import { buildGrid, tideAdvance, isNeighbour, ROWS, COLS } from './grid.js';
import { makeRandom, drawTile } from './letters.js';
import { scoreWord, scoreBreakdown } from './scoring.js';
import { WORD_SET } from './words.js';

export const ROUND_SECONDS = 90;
export const TIDE_SECONDS = 10;
export const TARGET_SCORE = 120;
export const MIN_WORD = 3;

export function ratingFor(score, wordsBanked) {
  if (score >= TARGET_SCORE) return '🏆 TIDE MASTER — the sea bows to you!';
  if (score >= 70) return '🌊 SHORE WALKER — a fine haul from the beach.';
  if (wordsBanked > 0) return '🐚 PUDDLE JUMPER — the tide got the best of you this time.';
  return '🏖️ DRY SAND — no words banked. The tide waits for no one.';
}

export class TideGame {
  constructor(seed) {
    this.random = makeRandom(seed ?? Math.floor(Math.random() * 1e9));
    this.grid = buildGrid(this.random);
    this.path = []; // [{r, c}] in the order picked
    this.cursor = { r: 2, c: 3 };
    this.score = 0;
    this.banked = []; // [{ word, points, breakdown }]
    this.bankedWords = new Set();
    this.secondsLeft = ROUND_SECONDS;
    this.tideIn = TIDE_SECONDS;
    this.tides = 0;
    this.phase = 'howto'; // howto | playing | over
    this.feedback = 'The tide is coming in — spell fast.';
    this.feedbackBad = false;
    this.onChange = null; // render hook
  }

  currentWord() {
    return this.path.map((p) => this.grid[p.r][p.c].letter).join('');
  }

  pickedSet() {
    return new Set(this.path.map((p) => p.r + ':' + p.c));
  }

  /** Click (or Space) on a tile: extend, truncate, or start a fresh word. */
  pick(r, c) {
    if (this.phase !== 'playing') return;
    const idx = this.path.findIndex((p) => p.r === r && p.c === c);
    if (idx >= 0) {
      // Tapping a picked tile rewinds the word back to it.
      this.path = this.path.slice(0, idx + 1);
    } else if (this.path.length === 0) {
      this.path = [{ r, c }];
    } else {
      const last = this.path[this.path.length - 1];
      if (isNeighbour(last.r, last.c, r, c)) this.path.push({ r, c });
      else this.path = [{ r, c }]; // a jump starts a new word
    }
    this.cursor = { r, c };
    this.setFeedback('trace a word through touching tiles', false);
    this.emit();
  }

  undoTile() {
    this.path.pop();
    this.emit();
  }

  clearPath() {
    this.path = [];
    this.emit();
  }

  /** Bank the traced word: validate, score, refill its tiles from the sea. */
  bank() {
    if (this.phase !== 'playing') return;
    const word = this.currentWord();
    if (this.path.length < MIN_WORD) {
      this.setFeedback(`“${word || '…'}” is too short — words need ${MIN_WORD}+ letters.`, true);
      this.emit();
      return;
    }
    const lower = word.toLowerCase();
    if (this.bankedWords.has(lower)) {
      this.setFeedback(`“${word}” is already banked — find a fresh one.`, true);
      this.emit();
      return;
    }
    if (!WORD_SET.has(lower)) {
      this.setFeedback(`“${word}” is not in the wordbook — try another.`, true);
      this.emit();
      return;
    }
    const tiles = this.path.map((p) => ({ ...this.grid[p.r][p.c], r: p.r, c: p.c }));
    const result = scoreWord(tiles);
    this.score += result.points;
    this.banked.push({ word, points: result.points, breakdown: scoreBreakdown(result) });
    this.bankedWords.add(lower);
    this.setFeedback(`✓ ${word} — +${result.points} pts (${result.breakdown})`, false);
    // The sea refills the banked tiles with fresh letters.
    for (const p of this.path) this.grid[p.r][p.c] = drawTile(this.random);
    this.path = [];
    this.emit();
  }

  /** One second of round time. Returns true when the round just ended. */
  tick() {
    if (this.phase !== 'playing') return false;
    this.secondsLeft -= 1;
    this.tideIn -= 1;
    if (this.tideIn <= 0) {
      tideAdvance(this.grid, this.random);
      this.tides += 1;
      this.tideIn = TIDE_SECONDS;
      // A word traced through a washed-out tile is lost with it; the rest
      // of the word slides one column right with the tide.
      const kept = [];
      for (const p of this.path) {
        if (p.c >= COLS - 1) continue;
        kept.push({ r: p.r, c: p.c + 1 });
      }
      if (kept.length !== this.path.length) {
        this.setFeedback('🌊 The tide washed away part of your word!', true);
      } else {
        this.setFeedback('🌊 The tide came in — a fresh column on the left.', false);
      }
      this.path = kept;
    }
    if (this.secondsLeft <= 0) {
      this.secondsLeft = 0;
      this.phase = 'over';
      this.path = [];
      this.emit();
      return true;
    }
    this.emit();
    return false;
  }

  start() {
    this.phase = 'playing';
    this.emit();
  }

  reset(seed) {
    const hook = this.onChange;
    const fresh = new TideGame(seed);
    Object.assign(this, fresh);
    this.onChange = hook;
    this.emit();
  }

  setFeedback(text, bad) {
    this.feedback = text;
    this.feedbackBad = bad;
  }

  emit() {
    if (this.onChange) this.onChange(this);
  }
}
