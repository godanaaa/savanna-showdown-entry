# Savanna Showdown — Battle Card Game

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/godanaaa/savanna-showdown-entry/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/godanaaa/savanna-showdown-entry/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A battle card game set on the Kenyan savanna, built for the
[make.fun bounty](https://make.fun/bounty/best-card-game-20261218-0000).
You face Tembo, the crafty old bull elephant, across the table: play an
animal card each round, higher strength wins and deals the difference as
damage, and the first side to 0 life loses.

## Play it

Serve `game/` with any static server and open it in a desktop browser:

```sh
node serve.ts   # serves game/ on http://localhost:8080
```

No network, no libraries: plain canvas 2D art drawn in code, ES modules,
system fonts only.

## The game

Ten savanna animals, each with a strength, a sun cost and one ability:

- **Lion** (8/3) — Roar: +2 strength vs grazers
- **Elephant** (7/3) — Stomp: +2 damage when it wins
- **Rhino** (9/4) — Thick Hide: takes 2 less damage
- **Cheetah** (6/2) — Swift: wins ties
- **Giraffe** (5/2) — Lookout: reveals Tembo's card while in your hand
- **Hyena** (5/2) — Scavenge: +1 sun if it loses
- **Wildebeest** (5/2) — Stampede: +2 when behind on life
- **Zebra** (4/1) — Herd: +1 strength, always
- **Honey Badger** (4/1) — Fearless: +3 vs stronger cards
- **Antelope** (3/1) — Dart: takes no damage if it loses

Sun refills by 1 every round (max 6); Rest gathers +2. Click a card to
select it, click again to play it. Arrow keys + Enter work too, H shows
help, R restarts, Esc returns to the title.

## Hand in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to `/output` and writes `dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are real renders of the game's own code, taken in headless
Chromium: the cover shows a table mid-game, Lion against Zebra, with both
life totals visible.
