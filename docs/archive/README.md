# Grand Prix 3D

A browser-based 3D Formula 1 style racing game. Plain HTML, CSS and JavaScript on top of
[Three.js r128](https://threejs.org/). There is no build step and no framework.

The game was created in a conversation with Claude and this repository holds the exact
game as it stood at hand-over. Nothing was redesigned or rewritten when it was moved here.

## Run it

Serve the folder with any static server (opening `index.html` straight from disk also works
in most browsers):

```sh
npm start            # http://localhost:8080  (uses npx http-server)
# or
python3 -m http.server 8080
```

Three.js is loaded from a CDN (`cdnjs.cloudflare.com`), so an internet connection is needed
the first time. To work offline run `npm run vendor:three` and point the script tag in
`index.html` at `vendor/three.min.js`.

## Project layout

```
index.html                         page structure: menu, HUD, settings, pad, script tags
css/styles.css                     all styling (menus, HUD, touch controls, settings, editor)
js/main.js                         the whole game (one classic script, no modules)
scripts/build_single.py            re-inlines css/js into one HTML file (dist/)
scripts/vendor_three.sh            optional offline copy of Three.js
legacy/grand-prix-3d.single-file.html   the original single-file game, kept for reference
CLAUDE.md                          architecture notes for Claude Code
```

`python3 scripts/build_single.py --check` rebuilds the single file from the split sources and
confirms it is byte-identical to the original in `legacy/`.

## Features

- Main menu: quick race, qualifying + race, time trial, race setup, settings, how to play
- Pit-lane qualifying with out lap, 5 AI rivals, starting grid, standing start, jump-start penalty
- Weather (sunny, overcast, rain, changeable) and night racing, wet track and rain tyres
- Tyre compounds and wear, pit stops with crew, damage, track limits and penalties
- DRS zones, ERS boost, slipstream, safety car, sector times, ghost car, race results and
  championship points
- 7 camera views including a cockpit with halo, steering wheel and dash
- Engine, wind, skid, rain and start-light sound (generated with the Web Audio API)
- Settings menu (graphics quality, volume, units, camera shake, FPS, vibration...)
- Touch controls you can move, resize and fade, with a slider steering option and presets
- Crowds, trees, sky dome, clouds, shadows, particles, skid marks, shiny car models

## Controls

| Action | Keys | Touch |
| --- | --- | --- |
| Steer | Arrow keys or A / D | steering buttons or slider |
| Gas / brake | Up / Down or W / S | pedals |
| DRS (green zone) | hold Space | DRS button |
| ERS boost | hold Shift or E | ERS button |
| Camera | C or 1 to 7 | Cam button |
| Pit stop call | P | Pit button |
| Order panel | T | Pos button |
| Pause | Esc | II button |
| Racing line | L | Settings |

## Putting it on GitHub

```sh
cd grand-prix-3d
git init
git add .
git commit -m "Import Grand Prix 3D"
git branch -M main
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin main
```

Any static host works for publishing (GitHub Pages: Settings, Pages, deploy from `main`, root).

## Known state

The game was developed without the ability to play-test it in a browser during the Claude
conversation, so expect some rough edges (handling feel, rival pace, performance on older
phones). See `CLAUDE.md` for hints on where things live.
