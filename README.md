# Grand Prix 3D

A browser-based 3D Formula 1 style racing game built with Three.js (r128), vanilla JavaScript and CSS. It needs no build step to play and runs directly from this repository.

## Launch the game

Requires Node.js 18+ (or any static file server).

```bash
npm start
# open http://localhost:8080
```

Optional settings: `PORT=9000 HOST=127.0.0.1 npm start`.

Python fallback:

```bash
npm run start:py
# or: python3 -m http.server 8080
```

`scripts/serve.mjs` is a zero-dependency static server that exposes only the browser-facing files (`index.html`, `css/`, `js/`, `vendor/`, `legacy/`). Three.js is bundled locally in `vendor/three.min.js`, so the game does not depend on a CDN at runtime.

## Repository layout

| Path | Purpose |
| --- | --- |
| `index.html` | Game shell, menus, HUD and touch controls |
| `css/styles.css` | Interface and responsive/mobile styling |
| `js/main.js` | Three.js scene, track, AI, physics, scoring, audio and controls |
| `vendor/three.min.js` | Locally vendored Three.js r128 |
| `scripts/serve.mjs` | Static development server |
| `scripts/build_single.py` | Produces a single-file HTML build in `dist/` |
| `scripts/vendor_three.sh` | Refreshes the vendored Three.js bundle |
| `tests/unit.test.mjs` | Node unit/static-server/regression checks |
| `tests/browser-flow.mjs` | Real Chromium flow smoke test |
| `legacy/grand-prix-3d.single-file.html` | Preserved legacy single-file build (backup) |
| `grand-prix-3d-project.zip` | Preserved original archive (backup) |

The backups are intentionally not modified by the build or tests.

## Controls

- **Keyboard:** arrows or WASD to drive, Up/W gas, Down/S brake. Hold Space for DRS in a green zone, Shift for ERS boost. `C` or `1`–`7` changes camera, `P` opens the pit-stop modal, `L` toggles the racing line, `T` shows the order, `Esc` pauses or closes the active pit modal.
- **Touch:** steering buttons (or steering slider), Gas, Brake, DRS and ERS buttons. Steering style, size, opacity and layout can be changed in Settings → Edit control layout.
- **Full screen:** button on the main menu and in Race setup.

## Features present

Quick race, Qualifying + race, Time trial, 5 AI rivals, starting grid, cockpit/chase cameras, tyre compounds and wear, pit stops, DRS/ERS, damage and penalties, safety car, weather (sunny, overcast, rain, mixed), day/night, ghost/best laps, championship points, settings, movable touch controls, optional racing line and minimap.

## Tests

```bash
npm run check:js   # syntax check for main.js and the local server
npm test           # Node unit, static-server and regression checks
npm run verify     # verify the single-file build matches current source
```

Browser smoke test (needs Playwright/Chromium; uses a local install or the shared runtime on this machine):

```bash
npm run test:browser
```

It launches a real Chromium page against the local server and exercises: menu render, Quick race → countdown → play, throttle input, pause/resume with Escape, pit modal open/close without stacking or freezing, return to menu, and mobile portrait touch-control bounds/non-overlap.

Run everything:

```bash
npm run test:all
```

## Build single-file copy

```bash
npm run build     # writes dist/grand-prix-3d.single-file.html
npm run verify    # confirms dist/ is in sync with index.html, CSS, JS and vendor/three.min.js
```

The output in `dist/` is generated and is not a replacement for the preserved legacy backup in `legacy/`.

## Phase 1 notes

Phase 1 extracted and organised the existing game, added a local server and automated checks, removed the unused duplicate legacy car builder, removed the duplicate race-start handler, fixed pit/pause modal coordination and same-compound pit-stop counting, guarded hidden HUD updates, improved mobile viewport/safe-area handling and portrait control spacing, defaulted coarse pointers to Low quality, and added a visible 3D boot-failure message.

Known remaining limitations and future work: AI race craft/realism, more detailed models and tracks, advanced physics, richer audio, further mobile performance tuning, and browser-specific visual polish. These are planned for later phases rather than Phase 1 foundation work.
