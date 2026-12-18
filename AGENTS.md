# Savanna Showdown — card game

Build directions for the agent session building this entry for the make.fun
bounty best-card-game-20261218-0000 (opens 2026-12-18T00:00:00Z,
closes 2026-12-19T00:00:00Z). Ryan (@godana) said yes to building and
submitting it. $100 across 50 places, no entry fee.

Kit: ~/workspace/card-game-20261218-kit/best-card-game-20261218-0000-kit
(CLI: cli/makefun.mjs inside it). This repo: ~/workspace/savanna-showdown-entry.

## What to build

A complete, original battle card game called "Savanna Showdown", set on the
Kenyan savanna. No network, no libraries: plain canvas 2D art drawn in code,
ES modules, system fonts only. Played with mouse and keyboard.

- Player vs AI opponent across a table: your hand below, opponent's hand above.
- Each card is a savanna animal with a strength value and a cost; play a card
  to the table, higher total strength wins the round and deals damage to the
  opponent's life total.
- Visible score / life totals for both sides. Title screen, win screen, loss
  screen. Cards must show readable values and costs.
- Keyboard: arrow keys / Tab to pick a card, Enter/Space to play it, H for
  help, R to restart, Esc back to the title. Mouse: click a card to play it.
- Screenshot presets through the URL: `?shot=start|play|end&seed=N`
  (see game/src/shots.js). `play` shows a mid-game table with cards played
  on both sides and both life totals visible.

## Layout of this repository

- `main.ts` — the entrypoint (Node 22, stdlib only): copies game/ and
  screenshots/ to /output (or $MAKEFUN_OUTPUT_DIR) and writes dossier.json
  with buildDossier from vendor/makefun-game.ts.
- `vendor/makefun-game.ts` — the kit's file, copied unchanged from the kit.
  Never edit it.
- `game/index.html` — the page; loads `game/src/main.js` as a module.
- `game/src/` — config.js (cards, animals, costs), random.js (seeded RNG),
  scene.js (table and card painters), input.js (mouse and keyboard),
  shots.js (screenshot presets), main.js (state machine, render loop, AI).
- `screenshots/` — 4 JPEGs, 1280x720: 1-play.jpg is the cover (mid-game
  table, cards played, both life totals visible).
- `shots.json` — the shot list used to take the screenshots.
- `LICENSE` — MIT, SPDX line at the top (written by `makefun init`).
- `.makefun/freshness.json` — root commit only (written by `makefun init`,
  drand round emitted after the competition opened).
- `.makefun/owner.json` — {"wallet": "DwP3TCxxSWTTqia3HiEMGNQAq3iMaUR4NWLELyMREhMR"}.

## Git history

- Root commit holds ONLY `.makefun/freshness.json` (run `makefun init` first,
  from the kit CLI). Then commit LICENSE alone, then the game in later
  commits. The repo must be created after the competition opened.
- Do NOT push to GitHub yourself and do NOT submit: the main agent does the
  GitHub push, the transcript bundle, the kit check and the submit. Finish
  with a verified local repo and report back: the commit SHA, the dossier
  result, and the screenshot list.

## Rules for this build

- Write every game source file fresh in this session with the write/edit tools.
  Do not copy code from the kit starter's game, from any earlier entry, or from
  any other entrant. The starter's main.ts is a reference only: write this
  entry's main.ts yourself.
- Never delete the output directory in main.ts; create it only if missing.
- Screenshots must be real renders of this game's own code, taken in a desktop
  browser (Playwright, headless Chromium, --no-sandbox), never edited or
  composited. 3 or 4 shots, each at most 256 KiB, long side at most 1280,
  short side at least 480.
- Before finishing: run the entrypoint locally
  (`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`), reproduce the
  grader run with the kit's grade-local command until it exits zero, and play
  the game end to end in the browser (title -> play cards -> win screen and
  loss screen, no console errors).
- Never pay any fee. This bounty has no entry fee.
- Never create a new make.fun account; the entry goes in as @godana.
- Never run `makefun login`, `makefun submit` or `makefun bundle` yourself.
