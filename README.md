# Twinframe Atelier

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/marysama/best-spot-the-difference-01/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/marysama/best-spot-the-difference-01/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

Two near-identical paintings hang side by side in the atelier — but the twin
has been tampered with. Objects have vanished, appeared, changed colour,
grown, shrunk, slid sideways, switched their lamps on or off, lost their
stripes. **Twinframe Atelier** is a complete spot-the-difference game that
runs in a desktop browser from static files: no network, no build step, no
downloads, no image assets. Every picture is painted procedurally on canvas
and every sound is synthesised with WebAudio.

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` with
`node serve.ts` and visit http://localhost:8123).

- **Compare the two frames** and click either picture exactly where they
  differ. A dashed ring and tick badge mark the spot on both frames, and the
  **differences-left counter** ticks down.
- **Chain combos:** consecutive finds raise your score multiplier up to
  &times;9. A wrong tap costs 3 seconds, 25 points and your combo — five
  hearts track your mistakes.
- **Beat the clock:** each level is timed, with a time bonus for finishing
  early and up to 3 stars for a clean, fast clear.
- **Stuck?** Three hints per level pulse a golden ring around one hiding
  place (for 150 points), and the magnifier lens zooms into either picture.

## The paintings

60 seeded levels across six worlds — Harbor Dawn, Whispering Forest, Lantern
Market, Koi Garden, Snowbound Village and Oasis Caravan — then around again,
harder: 5 differences in the first round, rising to 12, with less time per
find. Because every level is generated from a seed, a retry always repaints
the identical scene with the identical hiding places. Progress, stars and
best scores persist in `localStorage`.

Difference types planted by the scene generator: **removed**, **added**,
**recoloured**, **resized**, **moved**, **lit/unlit** and **pattern toggles**
(stripes, fruit, snow caps, awnings, scarf-and-hat, and more), always spaced
apart so rings never overlap.

## Controls

| Input | Action |
| --- | --- |
| Mouse / touch | Click a difference on either frame |
| Arrow keys + Enter | Move the crosshair and mark (Tab switches frame) |
| H | Hint |
| Z | Magnifier lens |
| P / Esc | Pause |
| M | Level map |
| S | Sound on/off |
| R | Restart level |

## Screenshots

Real renders of the game's own code, staged with `?shot=1..4` (three
differences found and ringed, several still hiding, counter showing):

- `screenshots/1-harbor.jpg` — Level 13, Harbor Dawn
- `screenshots/2-market.jpg` — Level 15, Lantern Market
- `screenshots/3-pond.jpg` — Level 16, Koi Garden
- `screenshots/4-forest.jpg` — Level 14, Whispering Forest

## Source layout

- `game/index.html`, `game/style.css` — page and atelier styling
- `game/src/rng.js` — seeded RNG (mulberry32); a level seed always rebuilds
  the same picture
- `game/src/art.js` — the painter: 38 vector object stamps (lighthouse,
  deer, koi, snowman, market stall, …) drawn with canvas paths
- `game/src/scenes.js` — six world generators, painted backgrounds, and the
  difference planter
- `game/src/audio.js` — synthesised WebAudio chimes, buzzes and fanfares
- `game/src/game.js` — HUD, timer, combos, hints, lens, keyboard play,
  overlays, level map, persistence, screenshot staging and self-test
- `main.ts` — Node 22 dossier builder (`node main.ts` writes `dossier.json`)
- `serve.ts` — tiny static server for local play-testing

Self-test: open `game/index.html?test=1`. It builds all 60 levels, verifies
difference counts and determinism, plays a level by clicking every difference
centre, checks the wrong-tap penalty and the hint, and reports in the title.

## License

MIT — see `LICENSE`.
