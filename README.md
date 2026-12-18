# moonmarket-duel

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/xiaowang2024160109/moonmarket-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/xiaowang2024160109/moonmarket-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Moonmarket Duel （月市对决）** — an original three-lane card duel under one moon.
Outbid Vesper across the Dawn, Noon and Dusk lanes: Ember ▲ beats Verdant ◆,
Verdant beats Tide ●, Tide beats Ember. Her hand is face-up and her intent is
telegraphed, so every round is a read-and-counter decision. Win lanes to dim
her lantern and earn starcoins, then spend them in the night market to grow
your deck between rounds. Three difficulties, synthesized sound, keyboard and
mouse, fully offline — no network requests, no external assets.

## Run it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

Or simply open `game/index.html` in a desktop browser.

Controls: click a card then a lane (or keys 1–8 to pick, Q/W/E for lanes,
Enter to end the turn).

## Layout

- `game/index.html` + `game/css/style.css` — page and night-market theme
- `game/js/cards.js` — the 24-card catalogue, elements, lanes, difficulties
- `game/js/state.js` — pure rules: lanes, counters, combat, market, Vesper's AI
- `game/js/render.js` — SVG card art and every screen's markup
- `game/js/audio.js` — WebAudio-synthesized sound, no audio files
- `game/js/main.js` — controller, input, turn flow, screenshot staging
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`
- `screenshots/` — four real renders of the game (battle, title, market, victory)

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
