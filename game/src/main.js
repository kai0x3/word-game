// main.js: boots LETTER TIDE — wires the buttons, the keyboard and the clock.
// ?shot=start|play|end and ?seed=N stage the screenshot states (see shots.js).

import { TideGame, ROUND_SECONDS } from './game.js';
import { renderAll } from './render.js';
import { applyShot } from './shots.js';
import { ROWS, COLS } from './grid.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = params.get('seed') ? Number(params.get('seed')) : undefined;

const game = new TideGame(seed);
game.onChange = () => renderAll(game);
renderAll(game);

let clock = null;
function ensureClock() {
  if (clock) return;
  clock = window.setInterval(() => {
    game.tick();
  }, 1000);
}

document.getElementById('start-btn').addEventListener('click', () => {
  game.start();
  ensureClock();
});
document.getElementById('again-btn').addEventListener('click', () => {
  game.reset();
  game.start();
  ensureClock();
});
document.getElementById('bank-btn').addEventListener('click', () => game.bank());
document.getElementById('clear-btn').addEventListener('click', () => game.clearPath());

// Keyboard: arrows move the cursor, Space picks a tile, Enter banks,
// Backspace undoes one tile, Escape clears the traced word.
document.addEventListener('keydown', (event) => {
  if (game.phase !== 'playing') return;
  const cursor = game.cursor;
  if (event.key === 'ArrowUp') {
    cursor.r = Math.max(0, cursor.r - 1);
    event.preventDefault();
  } else if (event.key === 'ArrowDown') {
    cursor.r = Math.min(ROWS - 1, cursor.r + 1);
    event.preventDefault();
  } else if (event.key === 'ArrowLeft') {
    cursor.c = Math.max(0, cursor.c - 1);
    event.preventDefault();
  } else if (event.key === 'ArrowRight') {
    cursor.c = Math.min(COLS - 1, cursor.c + 1);
    event.preventDefault();
  } else if (event.key === ' ') {
    game.pick(cursor.r, cursor.c);
    event.preventDefault();
  } else if (event.key === 'Enter') {
    game.bank();
    event.preventDefault();
  } else if (event.key === 'Backspace') {
    game.undoTile();
    event.preventDefault();
  } else if (event.key === 'Escape') {
    game.clearPath();
    event.preventDefault();
  }
  renderAll(game);
});

if (shot) {
  applyShot(game, shot);
  // Staged states are frozen renders for the screenshots — no live clock,
  // so the timer and tide meter show exactly what was staged.
}
