# 🌊 LETTER TIDE — words before the tide takes them

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/kai0x3/word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/kai0x3/word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An entry for [Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) on make.fun.

## The game

**LETTER TIDE** is a small, original word game that runs in desktop Chrome from
static files — no install, no network, no build step. Serve `game/` and open
`index.html`.

## The twist

The letter grid is a beach, and **the tide is always coming in**. Every
**10 seconds** a fresh column of letters washes in from the left — and the whole
right-hand column **washes out to sea**, letters and all. Words are traced
through touching letters (sideways, up, down, diagonal), so the board you are
reading is never the board you will have in ten seconds: you have to spot a
word, trace it, and bank it before the tide drowns it.

## How to play

1. **Click tiles** (or move with arrow keys + `Space`) to trace a word through
   touching letters. Each tile once per word.
2. Words need **3+ letters** and must be in the game's wordbook.
3. Press `Enter` or **BANK WORD** to score it. Banked tiles are refilled by the sea.
4. ★ **Golden letters** score double. A word spanning 3+ columns earns a
   **+5 tide bonus**.
5. The round lasts **90 seconds**. Reach **120 points** to become a Tide Master.

## Controls

Mouse: click tiles · Arrow keys: move cursor · `Space`: pick tile ·
`Backspace`: undo a tile · `Enter`: bank word · `Esc`: clear word

## Files

- `game/index.html` — the page
- `game/styles.css` — sea blues and sandy tiles
- `game/src/main.js` — boot, buttons, keyboard, clock
- `game/src/game.js` — the round: state, selection, banking, tide, timer
- `game/src/grid.js` — the letter beach: building it, the tide, word paths
- `game/src/letters.js` — letter bag, tile values, golden tiles
- `game/src/scoring.js` — what a banked word is worth
- `game/src/words.js` — the wordbook (1,693 ordinary English words)
- `game/src/render.js` — draws the round from the game state
- `game/src/shots.js` — stages the three screenshot states from real play
- `main.ts` — the hand-in program: copies `game/` + `screenshots/` to `/output`
  and writes `dossier.json` with the vendored make.fun library
- `vendor/makefun-game.ts` — the dossier house's library, unchanged from the kit

## Play it locally

```sh
python3 -m http.server --directory game 8000
# open http://localhost:8000
```

## License

MIT — see [LICENSE](LICENSE).
