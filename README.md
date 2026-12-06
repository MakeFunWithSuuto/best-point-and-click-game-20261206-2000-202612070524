# Hollowmere Light

[![make.fun competition](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/MakeFunWithSuuto/best-point-and-click-game-20261206-2000-202612070524/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/MakeFunWithSuuto/best-point-and-click-game-20261206-2000-202612070524/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

*A letter with no stamp, for a lighthouse with no keeper.*

An original point and click adventure for [make.fun's best point and click game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000). Pell Marrow, Hollowmere's post-runner, has one letter left on the last round of the year, addressed to the Keeper of a lighthouse that has been dark for ten winters. Every scene is painted in code on a canvas, every sound is made with Web Audio, and nothing is loaded from the network.

![Wick Quay](screenshots/1-wick-quay.jpg)

## What is in it

- **Six painted places**: the Post Office, Wick Quay, Lantern Row, Tock's Clock Loft, Hollowmere Rock and the Lamp Room.
- **Five townsfolk who remember**: Postmaster Wendle, Osk the Ferryman, Auntie Brine, Mister Tock and Smudge the cat. What you did and told them changes what they say, and the journal lists what each one remembers of you.
- **Twelve story threads**, each solved from what the story tells you (thaw a frozen postmark stamp, trade Brine news for a pie, start the town clock, give Tock another way to know the tide, persuade Osk to row to the Rock, braid a wick, light the Light).
- **Thirteen objects** to carry, give, use and combine.
- **A cursor that says what a click will do**: its icon changes with the verb and a label names the action ("Talk to Osk the Ferryman", "Use Oilcan on the seized gears").
- **Hold Tab (or Space)** to show every hotspot, **J** for the journal, **M** for the map (any place you have visited is one click away), **H** for a hint that points at what you can do now, **N** to mute.
- Walks start the instant you click and a double click runs or skips the walk to a door; lines type out and a click finishes them.

## Play

```bash
node serve.ts
# open http://localhost:8080 in Chrome
```

Left click walks, talks, takes and uses; right click looks. Click an object in the satchel to hold it, then click it on a person, a thing or another object.

## Source layout

- `game/src/scenes/` one file per place: its painting, floor, hotspots and who stands in it.
- `game/src/story/` one file per place: what each hotspot does, the conversations and puzzles.
- `game/src/actors/` one file per character, drawn in code.
- `painter.js` the brush kit; `dialogue.js`, `cursor.js`, `strip.js`, `journal.js` the interface; `director.js` the verbs a story script is written in; `interact.js` what a click does.
- `tools/playthrough.mjs` plays the game from title to ending with real clicks in headless Chrome; `tools/shoot.mjs` captures the screenshots.

## Hand-in

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed.
