# Goat

A pixel platformer about a small goat in a scarf, played across a year of twelve levels. The hills and clouds behind each level start out pale. Every key the goat finds embroiders one of them back in colour, stitch by stitch.

![The twelve months, January to December](months.png)

**Play online:** https://goat-2027.vercel.app/

## Run it locally

You need [Node.js](https://nodejs.org). There is nothing to install.

```bash
npm start
```

The game opens at `http://localhost:5173`. Press Ctrl+C to stop it. Opening `index.html` directly in a browser works too.

## Controls

| Key | Action |
|---|---|
| A / D or ← / → | Run |
| W, ↑ or Space | Jump (hold to jump higher) |
| S or ↓ | Drop fast |
| J, K or Shift | Ram with the horns |
| P or Esc | Pause |
| R | Restart the level |

To climb, jump against a wall and press jump again to kick off it. On a phone, use the on-screen buttons.

## How it plays

- **Twelve months.** Each month is one level with its own map, colours and weather. Finishing one opens the next.
- **Three keys per level.** The first weaves the near hills, the second the far peaks, the third the clouds. With all three, the sky is woven too.
- **Scarves.** Collecting keys unlocks new scarf colours.
- **Forage.** There are 18 foods to find, and each kind gives a boost:

| Food | Boost | Effect |
|---|---|---|
| Grasses | Sprint | Run faster for 4.5 seconds |
| Leaves and bark | Spring | Jump higher for 5.5 seconds |
| Herbs | Shield | Survive one hit from spikes or enemies |
| Salt and water | Air hop | Jump again in mid-air for 7 seconds |

Sleeping hedgehogs are safe to bounce on, until their spikes come out. Beetles have hard shells: jumping on one only bounces the goat off, so ram it instead.

Progress is saved in the browser you play in.

## Files

Plain HTML, canvas and JavaScript, with no libraries and no build step. All art, music and sound effects are made in code. The one thing loaded from the web is the VT323 font from Google Fonts.

| File | What it holds |
|---|---|
| `levels.js` | The twelve maps |
| `sim.js` | Physics, enemies and boost rules |
| `art.js` | The goat, enemies, keys and scenery |
| `fabric.js` | Printed patterns on the ground and plants, plus season and month themes |
| `textile.js` | Woven backgrounds and the stitching animation |
| `food.js` | Foods, their boosts and where they grow |
| `audio.js` | Music and sound effects |
| `game.js` | Game loop, camera, input and menus |
| `start.js` | Local server for `npm start` |
| `check.js` | Bot that tests whether levels can be finished |

## Change a level

Levels are text, one command per line or separated by `;`. Units are 16-pixel tiles, and y grows downward. A level starts as solid ground, and you carve space out of it.

| Command | Meaning |
|---|---|
| `open x y w h` | Carve out open space |
| `block x y w h` | Add solid ground |
| `pit x y w` | Spike pit, with y as the ground row |
| `spikes x y w` | Row of spikes |
| `start x y` | Where the goat begins |
| `door x y` | Exit |
| `flag x y [-1]` | Checkpoint (`-1` faces left) |
| `key x y` | Key, three per level |
| `c x y n` | Row of n foods |
| `arc x y n` | Arc of n foods |
| `slime x y [offset]` | Hedgehog, with an optional timing offset |
| `walk x1 y x2` | Beetle walking between x1 and x2 |

For `start`, `door`, `flag`, `slime` and `walk`, y is the row of the ground they stand on.

After a change, let the bot check that the level still works:

```bash
npm run check -- 4   # April only
npm run check        # all twelve, takes several minutes
```

`STUCK` or `UNREACHABLE` means the bot found no way through within its search limit, so try that spot yourself.

## Credit

2027 @nevertheless
