# You or Me?

A two-player story game for the browser. Ash and Ana spend a Sunday morning in Cubbon Park, until something is poured on the grass and the colour goes out of everything but the two of them.

This version covers Cubbon Park and Mumbai: Marine Drive at rush hour, the roofs above it, a night inside the Helix House office, and what the two of them carry out of it. Manali comes next.

![Walking to the bandstand](docs/walk.jpg)
![Marine Drive](docs/drive.jpg)
![Night shift](docs/office.jpg)
![The Manager](docs/manager.jpg)
![Gliding over the bay](docs/glide.jpg)

## Play

- **Alone:** the computer plays your partner. Tab swaps heroes.
- **Together:** one player opens a room and reads out the six-character code; the other joins with it. This needs the room server below.

Moves arrive with the story, and the pause menu lists the ones you have.

| Key | Action |
|---|---|
| W A S D, mouse | Move, look. Running into a low wall climbs it |
| Shift | Dodge, also in the air; hold to sprint |
| Space | Jump, again in the air for a second jump, hold to glide |
| Left click | Ash: bat. Ana: cards, kicks up close. Changes in the air, out of a sprint and out of a slide |
| Right click | Ash: guard. Ana: mark an enemy for Ash. When the sign shows over an attacker: counter |
| Hold right click in the air | Swing on the red thread |
| F | Pull yourself to a ledge or an enemy |
| C | Slide while running, dive in the air, crouch |
| G | Throw a coin; guards go and look |
| Q, R | Ash: Earthbreaker, Straight Six. Ana: Snare, Bloom |
| E | Finish a dazed enemy, quiet takedown, hold hands, revive, use |
| X | Both players: Never Let Go |
| Z, T | Lock on, quick phrases |
| Esc | Menu, graphics and sound settings, name of the music playing |

## Run it

Needs Node 22.

```
npm install
npm run dev      # game and room server at http://localhost:8787
npm test         # room server rules
npm run deploy   # build and publish to your own Cloudflare account
```

`SINGLE=you-or-me.html npm run build` also writes the whole game as one HTML file for playing alone offline.

## How it is made

There are no model, texture, sound or music files. `src/` builds them when the page loads: `body.js` and `gear.js` the people, `trees.js`, `land.js` and `park.js` the park, `sky.js` and `post.js` the light and drawn look, `mumbai.js` and `coast.js` the city, `audio.js` the effects, `music.js` the score. `story.js` (the park) and `mumbaistory.js` are the script, read top to bottom. `hero.js`, `moves.js`, `foes.js`, `quiet.js`, `manager.js` and `bot.js` are play. `net.js` and `server/` join two players: the host decides about enemies and story, each computer owns its own hero.

`tools/shot.mjs` opens a built page in headless Chromium and runs a script against it; `tools/auto.js` plays the game for tests (use with `node build.mjs --debug`).

Credits and licences: [CREDITS.md](CREDITS.md).

## Music

Every piece is written in `src/music.js` and played live, so it can follow the action: layers come in as a fight grows and leave when it ends. To change one, find its name in the pause menu, then in `music.js`.
