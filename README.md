# You or Me?

A two-player story game for the browser. Ash and Ana spend a Sunday morning in Cubbon Park, until something is poured on the grass and the colour goes out of everything but the two of them.

This version covers the story up to the end of Cubbon Park. Mumbai comes next.

![Walking to the bandstand](docs/walk.jpg)
![Fighting at the toy train](docs/fight.jpg)
![The Gardener](docs/gardener.jpg)

## Play

- **Alone:** the computer plays your partner. Tab swaps heroes.
- **Together:** one player opens a room and reads out the six-character code; the other joins with it. This needs the room server below.

| Key | Action |
|---|---|
| W A S D, mouse | Move, look |
| Shift | Dodge; hold to sprint |
| Space | Jump |
| Left click | Ash: bat. Ana: cards |
| Right click | Ash: guard, late guard reflects. Ana: mark an enemy for Ash |
| Q, R | Ash: Earthbreaker, Straight Six. Ana: Snare, Bloom |
| E | Hold hands, revive, use |
| X | Both players: Never Let Go |
| F, T | Lock on, quick phrases |
| Esc | Menu, graphics and sound settings |

## Run it

Needs Node 22.

```
npm install
npm run dev      # game and room server at http://localhost:8787
npm test         # room server rules
npm run deploy   # build and publish to your own Cloudflare account
```

`SINGLE=you-or-me.html npm run build` also writes the whole game, music included, as one HTML file for playing alone offline.

## How it is made

There are no model, texture or sound-effect files. `src/` builds them when the page loads: `body.js` and `gear.js` the people, `trees.js`, `land.js` and `park.js` the park, `sky.js` and `post.js` the light and drawn look, `audio.js` the effects. `story.js` is the script, read top to bottom. `hero.js`, `foes.js` and `bot.js` are play. `net.js` and `server/` join two players: the host decides about enemies and story, each computer owns its own hero.

`tools/shot.mjs` opens a built page in headless Chromium and runs a script against it; `tools/auto.js` plays the game for tests (use with `node build.mjs --debug`).

Credits and licences: [CREDITS.md](CREDITS.md).
