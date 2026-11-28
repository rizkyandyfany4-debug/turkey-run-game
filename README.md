# Gobble's Great Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/rizkyandyfany4-debug/turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/rizkyandyfany4-debug/turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A turkey's run from Thanksgiving dinner. Gobbles the turkey sprints
through the farmyard, the barn and the kitchen, outrunning the farmer,
jumping fences and crates, ducking under lanterns, hiding behind hay
bales, and dodging the oven and the swinging carving knife — until he
reaches the woods and escapes, or the farmer catches him.

## Play it

Serve `game/` with any static server and open `game/index.html` in
desktop Chrome. It plays offline: no network requests, all art drawn
on canvas, all sound made with WebAudio.

- **SPACE / ↑** jump — **↓** duck and hide — **→** sprint — **M** mute
- Click **START THE RUN**, or press ENTER. Click **RUN AGAIN** (or
  ENTER) after a caught or escaped ending to run again.
- Corn is +50 and pulls you away from the farmer. A feather is an
  extra life. Gravy slows the farmer down. Five corn in a row without
  a stumble earns a +100 bonus. Every stumble lets the farmer gain;
  if he reaches you, you are caught.

## How it is built

Plain canvas 2D, no libraries, no build step. The source is split
into files with one job each under `game/src/`:

- `config.js` — tuning numbers, stages and the autumn palette
- `random.js` — the seeded random generator
- `audio.js` — WebAudio sound effects, generated tones only
- `input.js` — keyboard and mouse
- `turkey.js` — the player: running, jumping, ducking, drawn
- `farmer.js` — the farmer: chasing, searching, cornering
- `obstacles.js` — fences, hay, mud, crates, lanterns, barrels, the
  oven, the carving knife, pots, rolling pins — and the pickups
- `stages.js` — farmyard, barn, kitchen: difficulty and scenery
- `render.js` — the canvas drawing, HUD, title and end screens
- `game.js` — the state machine, the main loop and scoring

`main.ts` copies `game/` and `screenshots/` to the output directory
and writes `dossier.json` with the kit's `vendor/makefun-game.ts`.

Entered on [make.fun](https://make.fun/bounty/turkey-run-game-01) — see
the bounty at https://make.fun/bounty/turkey-run-game-01.

<sub>Entered on [make.fun](https://make.fun/?ref=0adx9fja&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
