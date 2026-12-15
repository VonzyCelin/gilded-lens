# gilded-lens

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounties/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=badge&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/VonzyCelin/gilded-lens/rank.svg)](https://make.fun/bounties/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=badge&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/VonzyCelin/gilded-lens/reward.svg)](https://make.fun/bounties/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=badge&utm_campaign=best-spot-the-difference-game-20261215-0400)

**The Gilded Lens** — a spot-the-difference atelier. Five paintings hang in gilded
frames, each beside an imperfect copy: a harbor at dawn, a forest cabin, a market
lane, an observatory under the stars, and a garden tea party. Forty-one differences
hide across the collection (8–9 per painting). Click either panel where the copyist
slipped; every find is ringed in gold on **both** panels and entered by name in the
catalogue beneath the frames, while a big brass counter keeps count of how many
differences remain.

## How to play

- **Click / tap** either painting at a difference. Found differences get gold rings
  with check badges on both panels, a burst of gilt particles, and a catalogue entry
  ("the lighthouse lamp", "the market cat", …).
- **Score** grows with streaks (100, 125, 150, …); a wrong click costs 25 and breaks
  the streak. A timer runs per painting and finishing quickly pays a time bonus.
- **Hints**: 3 per painting. A pulsing dashed ring glimmers around one unfound
  difference on both panels (−40 points).
- **Stars & gallery**: each painting awards up to 3 stars (few mistakes, hints to
  spare), saved between visits and shown on the gallery wall with thumbnails.
- **Pause** any time; completion shows a star modal with time, mistakes, and score.
- **Keyboard**: arrow keys move the lens reticle (Shift = faster), Enter guesses,
  Tab swaps panels, H spends a hint, P pauses.
- Sound is synthesized live with WebAudio — chimes that rise with your streak, a low
  thud for mistakes, a hint shimmer, and a completion arpeggio. No audio files.

Every painting is drawn procedurally on canvas, twice: the copy flips exactly the
listed differences and nothing else (all texture is index-hashed, never sequential
random), so a ring always lands on a real, visible change.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Or open `game/index.html` through any static file server. No build step, no
dependencies, works offline.

To produce the make.fun dossier output:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshot staging for the dossier images: `?shot=title`, `?shot=play`,
`?shot=market`, and `?shot=end` arrange genuine mid-game states (real found sets,
scores, and timers) with the clock frozen.

## Source layout

- `game/index.html` — page shell and canvas.
- `game/src/scenes.js` — the five paintings. Each painter draws a scene in painting
  space (544×352) for variant 0 (THE ORIGINAL) and variant 1 (THE COPY); the copy
  flips exactly the differences declared in `SCENES[i].diffs` (`x`, `y`, `r`, `label`).
- `game/src/main.js` — game state and rendering: gilded frames and plaques, the
  remaining-differences counter pill, found pips, catalogue chips, gold rings on both
  panels, hint ring, particles, title / gallery / pause / completion screens, mouse
  and keyboard input, and the `?shot=` staging.
- `game/src/audio.js` — tiny WebAudio synth for all sound effects.
- `main.ts`, `serve.ts`, `vendor/makefun-game.ts` — make.fun kit entry, local static
  server, and dossier builder.
- `screenshots/` — four 1280×720 dossier screenshots (title, harbor hunt, market
  hunt, completion).
- `shots.json` — the staging query for each screenshot.
