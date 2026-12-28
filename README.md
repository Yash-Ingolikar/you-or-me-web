# You or Me?

A two-player story game for the browser. Ash and Ana spend a Sunday morning in Cubbon Park, until something is poured on the grass and the colour goes out of everything but the two of them.

The whole story is here, in four places. In Cubbon Park: the morning it goes wrong. In Mumbai: Marine Drive at rush hour, the roofs above it, and a night inside the Helix House office. In Manali: a frozen lake on a horse and a yak, a cold store with eleven crates, a blizzard, a ski run with the mountain coming down behind it, and two dragons. In Hampi: a ruined market that fights back, a horse ride under the fort's guns, a stone gatekeeper, war elephants, and the king's platform in the rain. There you both answer one question, alone. Four answers, four endings.

![Walking to the bandstand](docs/walk.jpg)
![Marine Drive](docs/drive.jpg)
![Night shift](docs/office.jpg)
![The Manager](docs/manager.jpg)
![Gliding over the bay](docs/glide.jpg)
![Horse and yak against the wolves](docs/manali-ride.jpg)
![Two dragons after a helicopter](docs/manali-chase.jpg)
![The door to Hampi](docs/manali-portal.jpg)
![Riding the river bank in Hampi](docs/hampi-ride.jpg)
![The Gatekeeper](docs/hampi-gate.jpg)
![The king's platform](docs/hampi-king.jpg)
![You or me?](docs/hampi-question.jpg)

## Play

- **Alone:** the computer plays your partner. Tab swaps heroes.
- **Together:** one player opens a room and reads out the six-character code; the other joins with it. This needs the room server below.

Moves arrive with the story, and the pause menu lists the ones you have.

| Key | Action |
|---|---|
| W A S D, mouse | Move, look. Running into a low wall climbs it |
| Shift | Dodge, also in the air; hold to sprint |
| Space | Jump, again in the air for a second jump, hold to glide |
| Left click | Ash: bat. Ana: cards, kicks up close. Changes in the air, out of a sprint and out of a slide. In Hampi: a sword (hold to throw the ring) and a bow (hold to draw) |
| Right click | Ash: guard. Ana: mark an enemy for Ash. When the sign shows over an attacker: counter |
| Hold right click in the air | Swing on the red thread |
| F | Pull yourself to a ledge or an enemy |
| C | Slide while running, dive in the air, crouch |
| G | Throw a coin; guards go and look |
| Q, R, V | Ash: Earthbreaker, Straight Six, Ember. Ana: Snare, Bloom, Frost Fan |
| E, H | Get on or off your horse, yak or elephant, whistle for it |
| On skis | A and D carve, W tucks, S brakes, Space jumps |
| On a dragon | Mouse or W A S D steers, left click breathes, Shift rolls |
| E | Finish a dazed enemy, quiet takedown, hold hands, revive, use |
| X | Both players: Never Let Go |
| Z, T | Lock on, quick phrases |
| Esc | Menu, graphics and sound settings, name of the music playing |

### On a phone

Turn the phone sideways, or hold it upright and the game turns itself. Touch controls appear on their own.

| Thumbs | Action |
| --- | --- |
| Left thumb | Walk; push past the ring to run, gallop or tuck on skis |
| Right thumb, anywhere free | Look around |
| Round buttons | Attack, Jump, Dodge, Guard or Mark, Slide or Crouch, Thread, powers. They change with what you are doing: Swing in the air, Breathe on a dragon, Get off on a horse |
| The gold sign | Use, hold hands, help up, get on |
| Swipe | Draw the kolam |
| Your partner's name | Play as the other one |

**Choose a chapter** in the title and pause menus goes straight to any of the 21 chapters.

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

There are no model, texture, sound or music files. `src/` builds them when the page loads: `body.js` and `gear.js` the people, `trees.js`, `land.js` and `park.js` the park, `sky.js` and `post.js` the light and drawn look, `mumbai.js` and `coast.js` the city, `manali.js` and `valley.js` the snow, `beasts.js` the animals and machines, `vijaya.js` and `ruins.js` Hampi, `stone.js` and `ghost.js` its enemies and its ghosts, `hampi.js` what is behind the portal, `audio.js` the effects, `music.js` the score. `story.js` (the park), `mumbaistory.js`, `manalistory.js` and `hampistory.js` are the script, read top to bottom. `hero.js`, `moves.js`, `foes.js`, `ride.js`, `quiet.js`, `manager.js`, `frost.js` and `bot.js` are play. `net.js` and `server/` join two players: the host decides about enemies and story, each computer owns its own hero.

`tools/shot.mjs` opens a built page in headless Chromium and runs a script against it; `tools/auto.js` plays the game for tests (use with `node build.mjs --debug`).

Credits and licences: [CREDITS.md](CREDITS.md).

## Music

Every piece is written in `src/music.js` and played live, so it can follow the action: layers come in as a fight grows and leave when it ends. To change one, find its name in the pause menu, then in `music.js`.
