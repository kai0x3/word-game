// render.js: draws the round — top bar, grid, feedback and word lists.
// Re-renders from the game state on every change; the grid is only 42 tiles.

import { ROWS, COLS, cellKey } from './grid.js';
import { tileValue } from './letters.js';
import { ROUND_SECONDS, TIDE_SECONDS, TARGET_SCORE, ratingFor } from './game.js';

const $ = (id) => document.getElementById(id);

function formatTime(seconds) {
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}

function renderTopBar(game) {
  $('hud-score').textContent = String(game.score);
  $('hud-target').textContent = String(TARGET_SCORE);
  const timeEl = $('hud-time');
  timeEl.textContent = formatTime(game.secondsLeft);
  timeEl.classList.toggle('low', game.secondsLeft <= 15 && game.phase === 'playing');
  $('tide-fill').style.width = Math.round((game.tideIn / TIDE_SECONDS) * 100) + '%';
}

function renderGrid(game) {
  const gridEl = $('grid');
  gridEl.innerHTML = '';
  const picked = game.pickedSet();
  const orderOf = new Map(game.path.map((p, i) => [cellKey(p.r, p.c), i + 1]));
  const washingOut = game.phase === 'playing' && game.tideIn <= 3;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const tile = game.grid[r][c];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tile';
      btn.dataset.r = String(r);
      btn.dataset.c = String(c);
      btn.setAttribute('role', 'gridcell');
      if (tile.golden) btn.classList.add('golden');
      if (picked.has(cellKey(r, c))) {
        btn.classList.add('picked');
        const order = document.createElement('span');
        order.className = 'order';
        order.textContent = String(orderOf.get(cellKey(r, c)));
        btn.appendChild(order);
      }
      if (washingOut && c === COLS - 1) btn.classList.add('washing');
      if (game.cursor.r === r && game.cursor.c === c && game.phase === 'playing') {
        btn.classList.add('cursor');
      }
      const letter = document.createElement('span');
      letter.textContent = tile.letter;
      btn.appendChild(letter);
      const val = document.createElement('span');
      val.className = 'val';
      val.textContent = String(tileValue(tile));
      btn.appendChild(val);
      btn.addEventListener('click', () => game.pick(r, c));
      gridEl.appendChild(btn);
    }
  }
}

function renderWordLine(game) {
  const word = game.currentWord();
  $('current-word').textContent = word || ' ';
  $('word-hint').textContent =
    word.length === 0
      ? 'trace a word through touching tiles'
      : word.length + ' letters — Enter to bank';
  const fb = $('feedback');
  fb.textContent = game.feedback;
  fb.classList.toggle('bad', game.feedbackBad);
}

function renderFound(game) {
  $('found-count').textContent = '(' + game.banked.length + ')';
  const list = $('found-list');
  list.innerHTML = '';
  for (const entry of game.banked) {
    const li = document.createElement('li');
    li.textContent = entry.word + ' ';
    const pts = document.createElement('b');
    pts.textContent = '+' + entry.points;
    li.appendChild(pts);
    list.appendChild(li);
  }
}

function renderEnd(game) {
  $('end-score').textContent = String(game.score);
  $('end-words').textContent = String(game.banked.length);
  const best = game.banked.reduce(
    (top, e) => (e.points > (top?.points ?? -1) ? e : top),
    null,
  );
  $('end-best').textContent = best ? best.word + ' +' + best.points : '—';
  $('end-rating').textContent = ratingFor(game.score, game.banked.length);
  const list = $('end-list');
  list.innerHTML = '';
  for (const entry of game.banked) {
    const li = document.createElement('li');
    li.textContent = entry.word + ' ';
    const pts = document.createElement('b');
    pts.textContent = '+' + entry.points;
    li.appendChild(pts);
    list.appendChild(li);
  }
  $('end-title').textContent =
    game.score >= TARGET_SCORE ? '🏆 Time — you beat the tide!' : '⏱ Time — the tide went out';
}

/** Show exactly one of the three screens, then draw the HUD and the board. */
export function renderAll(game) {
  renderTopBar(game);
  $('howto').classList.toggle('hidden', game.phase !== 'howto');
  $('play').classList.toggle('hidden', game.phase !== 'playing');
  $('endscreen').classList.toggle('hidden', game.phase !== 'over');
  if (game.phase === 'playing') {
    renderGrid(game);
    renderWordLine(game);
    renderFound(game);
  } else if (game.phase === 'over') {
    renderEnd(game);
  }
}
