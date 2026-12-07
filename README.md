[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/asdjiaju/point-and-click-game-20261207/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/asdjiaju/point-and-click-game-20261207/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

# The Keeper's Lamp

A complete, original point and click game in one room, at dusk. Mara, the
keeper of a small lighthouse, has one job before the storm arrives: light the
oil lamp, so the supply ship can find its way home.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with
`node serve.ts` and open http://localhost:8080). No network request is made;
the game is plain static files.

Click things in the room — or use the keyboard: **Tab** and the **arrow keys**
move the look between hotspots, **Enter** uses one, **1** and **2** pick up an
inventory item, **R** starts over, **M** mutes the sound. Click a line of
dialogue to hear the next one.

The puzzle, in three moves:

1. Take the **brass key** from its hook by the door.
2. Unlock the **desk drawer** with it, and find the **box of matches** inside.
3. Light the **oil lamp** with the matches, before the ship rounds the point.

Talk to Mara herself for a little company along the way. The cat, asleep on
the rug, has the right idea.

## What is in here

- `game/` — the playable game: `index.html` plus its ES modules under
  `game/src/`. The scene is painted entirely with the canvas 2D API
  (`scene.js`: layered brush dabs, gradients and grain, no image files), the
  puzzle and dialogue live in `game.js`, the sounds are synthesized live with
  the Web Audio API (`audio.js`), and `shots.js` stages the four screenshot
  scenes.
- `screenshots/` — four real renders of the game's own code, taken in a
  headless browser: the opening, the key, the matches, and the lamp lit.
- `main.ts` — the entry program (Node 22): copies `game/` and `screenshots/`
  to the output directory and writes `dossier.json` with the vendored
  `vendor/makefun-game.ts`.
- `shots.json` — the four screenshot scenes (`?shot=start|key|matches|end`).
- `serve.ts` — a tiny static server for playing locally.

## The idea

Its own idea, art, sounds and names. A lighthouse keeper's cottage, a storm
coming in, a lamp that has to burn — painted in code, one room, one small
promise kept. Nothing here is copied from a commercial game.

## License

MIT. See [LICENSE](LICENSE).
