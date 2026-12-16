# makefun-a2-1216

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/aree0704/makefun-a2-1216/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/aree0704/makefun-a2-1216/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**Twinlight Tides** is an original spot-the-difference game for desktop browsers. Every night the world and its twin drift apart, and you have until the wick burns out to find what changed on **either** side. Built for make.fun's [Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400) bounty.

![Chapter I mid-hunt: two lantern-lit canal scenes side by side, gold rings on the found differences, a hint ring, and the lantern counter showing 3 of 7 found](screenshots/1-lantern-market-hunt.jpg)

## The game

- **Three hand-painted chapters**, each with more and subtler differences and a tighter wick:
  1. *The Lantern Tide Market*: a floating night market on a moonlit canal (7 differences, 95 s).
  2. *The Clockwork Glasshouse*: golden hour among brass gears and glass (8 differences, 100 s).
  3. *The Starwhale Lighthouse*: aurora, a whale drawn in stars, and a north-shore lighthouse (9 differences, 105 s).
- **Differences on both sides.** Neither picture is "the original". Some changes are on the dusk side and some on the twin side. In chapter I the canal always reflects the *unchanged* skyline, so a changed lantern or window gives itself away against its own reflection.
- **Feel:** each find draws a gold ring with a spark burst on both panels and plays a chime that climbs a pentatonic scale as your combo grows. A miss shakes the frame and costs 5 seconds. In the last 15 seconds the frames pulse red and the wick ticks.
- **Hints that behave:** you get three per chapter. A breathing ring lights up *near* an unfound difference, never exactly on it.
- **Magnifier:** hold **Z** (or Shift) to put twin lenses on the same spot in both pictures.
- Field notes record every find in words. You earn stars for time left and a clean run, and the voyage log totals all three chapters.

| | |
|---|---|
| ![Chapter II with the twin magnifier lenses over the teapot](screenshots/2-clockwork-glasshouse-loupe.jpg) | ![Chapter III with the wick nearly out and the frames glowing red](screenshots/3-starwhale-lighthouse-wick.jpg) |

**Controls:** use the mouse to click a difference on either picture. Keys: **H** hint, hold **Z** magnifier, **P**/**Esc** pause, **R** restart the chapter, **M** sound, **Enter** continue, **1-3** pick a chapter on the title screen.

## How it is made

Everything is original and written for this entry. There are no libraries, image files, audio files or fonts to download. All art is painted procedurally on `<canvas>` from fixed seeds, and all sound is synthesised with WebAudio. The game runs fully offline from static files in `game/`.

| File | Job |
|---|---|
| `game/src/scenes/*.js` | One painted scene per chapter, with its list of differences and their hit circles |
| `game/src/paint-kit.js` | Shared painting tools: glow, bloom, grain, vignette, lanterns, gears, water reflection |
| `game/src/scene-cache.js` | Paints each chapter's two panels once |
| `game/src/hunt.js` | The rules: finds, misses, combo, hints, wick, score, stars |
| `game/src/hud.js` | Panel frames, find markers, hint ring, lantern counter, wick timer, field notes |
| `game/src/screens.js` | Title, chapter banner, pause, chapter cleared, time out, voyage log |
| `game/src/effects.js` | Find bursts, miss crosses, floating score text, shake, ambient motes |
| `game/src/audio.js` | Synthesised chimes, thuds, ticks, fanfare and ambient pad |
| `game/src/loupe.js`, `input.js`, `progress.js`, `main.js` | Magnifier, mouse/keyboard, saved stars, state machine and loop |

Checks in `tools/` (they need `npm install` and a local Chromium from `npx playwright install chromium`):

- `node tools/verify-scenes.mjs` renders both panels of every chapter and checks that each difference changes pixels only inside its own hit circle, with no stray changes anywhere else.
- `node tools/playtest.mjs` plays every chapter with real clicks on both panels and fails on any network request or error.
- `node tools/capture.mjs` takes the screenshots in `screenshots/` from real play.
- `node tools/build-twice.mjs` runs `main.ts` twice and confirms the output is byte-identical.

## Run it

```sh
node serve.ts                          # then open http://localhost:8080 to play
MAKEFUN_OUTPUT_DIR=out node main.ts    # hand-in: copies game/ and screenshots/, writes out/dossier.json
```

Requires Node.js 22.18 or later. MIT licensed.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
