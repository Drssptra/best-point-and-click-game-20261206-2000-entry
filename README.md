# The Last Light — a point & click rescue

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Drssptra/best-point-and-click-game-20261206-2000-entry/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Drssptra/best-point-and-click-game-20261206-2000-entry/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete, original point-and-click game that plays offline in a desktop
browser from its own static files. No build step, no network, no assets:
the painted lamp room, the characters and every sound are drawn and
synthesized in code.

## The story

Storm night. The great lighthouse lamp has drunk its last oil, keeper Bram
has twisted his ankle, and the ferry *Marigold* — forty souls aboard — is
coming in blind through the reef. You are Pip, the apprentice. Relight the
lamp before she reaches the rocks, in the order Bram's log insists on:

**Oil → trim → light → crank → beam.**

Fill the oil can at the barrel and pour it into the reservoir; unlock the
desk drawer with your brass key and trim the charred wick with the scissors;
strike a match; bribe Miso the cat off the crank handle with a sardine; fit
the crank and turn the lens so the beam sweeps the sea. Bram remembers what
you did — the tea you made him, the match that sputtered, the cat you fed —
and his hints always point at the real next step.

## How to play

- Click a hotspot: Pip walks there, then acts. Click the floor to walk.
- Verbs: **WALK / LOOK / USE / TALK** (keys 1–4).
- Click an inventory item, then a hotspot, to use the item on it.
  Click a selected item again to examine it.
- `H` toggles hotspot labels, `M` mutes, `Esc` cancels, `R` restarts,
  arrow keys / `A` / `D` walk.

Thirteen hotspots, seven inventory items, dialogue choices, an objective
banner with stage pips, synthesized rain and ferry horn, and a clear ending
when the beam sweeps out and the *Marigold* passes safe.

## Run it

Serve `game/` with any static file server and open `index.html`, for example:

```sh
cd game && python3 -m http.server 8080
```

Screenshot scenes are staged with `?shot=cover|dialogue|puzzle|ending`.

## Layout

- `game/index.html` — the page; loads `game/src/main.js`
- `game/src/story.js` — items, objectives, dialogue and every puzzle rule
- `game/src/scene.js` — the painted lamp room and the great lamp
- `game/src/characters.js` — Pip, Bram and Miso the cat
- `game/src/hotspots.js` — the thirteen clickable things and cursor phrases
- `game/src/hud.js` — objective, verbs, inventory, dialogue, cursor
- `game/src/audio.js` — synthesized rain, pours, purrs and ferry horn
- `game/src/shots.js` — screenshot staging
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`
- `screenshots/` — four real renders of the game, cover first
