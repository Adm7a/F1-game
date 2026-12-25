# Grand Prix 3D: notes for Claude Code

Static browser game. No bundler, no modules, no tests. Edit the files and reload.

- `index.html` markup only. `css/styles.css` all CSS. `js/main.js` all logic (a classic script,
  everything is a global; it runs after `three.min.js` r128 from the CDN, so use r128 APIs only:
  e.g. no `CapsuleGeometry`, `THREE.OrbitControls` is not loaded).
- Run: `npm start` (or `python3 -m http.server 8080`). Check syntax: `npm run check:js`.
- `python3 scripts/build_single.py --check` rebuilds the one-file version and compares it to
  `legacy/grand-prix-3d.single-file.html` (only expected to match until you change the game).

## Important gotchas

- Execution order matters. Top-level `const`/`let` are used before their later declarations in
  places, but only inside functions that run after load. `initMenu();showMenu();` near the end
  runs at load time, so anything it touches must already be declared. For example `const fmt`
  is declared *after* that call, so do not call `fmt` from `showMenu`, `reset` or `refreshHome`.
- `edit_version`-style string patching produced this code, so some lines are very long and some
  dead code remains (`carOld`, `buildCarOld`, a leftover `const dm0`/`gapAhead` in `update`).
  Safe to delete or tidy.
- Cars face +z. `side(i)` is the track-normal at index `i`; positive offset is +x on the
  start straight. `h` is the player heading, `speed` is m/s (km/h = speed*3.6).
- Rivals are not physics bodies: they follow the track index `r.p` with a lateral offset `r.off`.

## Where things live in `js/main.js` (search for these names)

- World: track mesh + asphalt texture, `ribbon()` barriers, `buildTrees()`, `stand()`,
  `buildCrowd()`/`crowdUpdate()` (instanced spectators), paddock/pit lane/garages, DRS zones
  (`drsZ`), lamps, `sign()` ad boards.
- Cars: `buildCar()` (Phong materials, wheels in `g.userData.wheels`), `halo()`, `addShadow()`,
  cockpit rig (`cockpit`, `wheelG`, `dash()`), ghost car (`ghost`, `ghostStep()`).
- Sky and weather: `WXB`, `applyWx()`, `wxStep()`, `rainUpdate()`, `skyStep()`, `initWx()`.
- Particles: `puff()`, `sparks()`, `partStep()`, `doFx()`, `skid()`, `confetti()`.
- Game flow: `reset()`, `beginQuali()`, `endQuali()`, `launch()`, `showMenu()`, `finishRace()`,
  `setPause()`, `loop(now)` (state machine: menu, count, play, over, qdone).
- Simulation: `update(dt)` (player physics, tyres, DRS/ERS, penalties, rival AI, lap logic),
  `pitStep()`, `rivalPit()`, `tg()` tyre grip.
- Camera: `camUpdate()`, `camNames`.
- UI: `drawUI()`, `chips()`, `initMenu()`, `refreshHome()`, tower (`towerStep`).
- Settings and controls: `S` (saved settings), `saveSet()`, `applyQuality()`, `buildSettings()`,
  layout editor (`defLay()`, `applyLayout()`, `openEdit()`, `presetLay()`), slider steering
  (`ana`, `anaOn`).
- Audio: `initAudio()`, `audioStep()`, `beep()`.

## Persistence (localStorage keys)

`gp3d` best lap, `gp3dst` career stats, `gp3dch` championship points, `gp3dset` settings and
control layout.

## Ideas not built yet

More circuits, tilt steering, yellow flags, car setup beyond three presets, replays, a proper
test/CI setup, splitting `main.js` into modules.
