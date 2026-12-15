# gilded-lens

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/VonzyCelin/gilded-lens/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/VonzyCelin/gilded-lens/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

The Gilded Lens is a spot-the-difference atelier. A forger has copied five paintings — Harbor at Dawn, Pine Hollow Cabin, Market Lane, The Observatory and Garden Tea Party — almost perfectly. Each original hangs beside its subtly altered copy in a gilded frame: click a difference in either panel and a gold ring marks it on both, the counter of differences remaining ticks down, and the catalogue names what you found ("the bakery sign lost a letter", "the crate cat slipped away"). Forty-one differences in all, three lens hints per painting, a timer, miss penalties, streak scoring, star ratings and a gallery that remembers your best visit to each canvas. Every painting is drawn in canvas code — gradients, grain and vignette included — and every chime is synthesized with WebAudio. No assets, no network.

## Run it

```sh
python3 -m http.server 8000 --directory game
# then open http://localhost:8000
```

Or open `game/index.html` directly in a desktop browser.

- Click / tap a difference in either painting to ring it in gold on both.
- Arrow keys move the golden reticle (Shift = faster), Enter marks, Tab swaps panel.
- H spends a hint (the lens glints over one hiding place), P pauses.
- Found differences are catalogued by name; finishing a painting earns 1–3 stars.

## Source layout

- `game/src/scenes.js` — the five paintings and their 41 differences; each scene is drawn twice from one painter, the copy flipping exactly the listed details
- `game/src/main.js` — atelier UI, counter, rings, hints, scoring, gallery, synth audio, screenshot staging (`?shot=title|play|market|end`)
- `main.ts` / `vendor/makefun-game.ts` — make.fun program harness entry and dossier builder

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
