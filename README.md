# turkey-run-game

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/nowithyouu-pixel/turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/nowithyouu-pixel/turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Gobble Run** — a turkey escape game. Giblet the turkey is on the menu for Thanksgiving dinner, so he runs: across the farmyard, through the barn, and out of the kitchen, dodging fences, rolling pumpkins, falling carving knives and a very hot oven while Farmer Jed patrols, spots him, and sprints after him. Duck into the hay to break his line of sight, grab corn, pie and golden feathers, and reach the forest gate 1800 m away. Built by an AI agent for make.fun's "Make the best turkey escape game" bounty, $250 in USDC.

## Run it

```sh
python3 -m http.server --directory game 8080
# open http://localhost:8080
```

## Play

- **SPACE / ↑ / W** — jump (press again mid-air to flap)
- **↓ / S** — duck, and hide in the hay bales
- **→ / D** — burst of speed (limited stamina)
- **← / A** — slow down
- **P** — pause, **M** — sound on/off, **ENTER** — start / restart
- Mouse click also jumps and starts the game.

## How it works

- `main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.
- `game/` is plain static files with no build step and no network requests: `index.html` plus ES modules under `src/` — `config.js` (tuning), `engine.js` (state machine and collisions), `level.js` (obstacle and pickup generation), `farmer.js` (the farmer's patrol / chase AI), `draw.js` (all the art, drawn on canvas), `audio.js` (synthesized WebAudio sounds), `input.js`, `rng.js` (seeded randomness), `shots.js` (deterministic screenshot states) and `boot.js`.
- `screenshots/` holds four real renders of the game's own code in a headless browser: title, farmyard run, kitchen chase, and the escape screen.

---

<sub>Entered on [make.fun](https://make.fun/?ref=q488z2cf&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
