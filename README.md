# Flux Studio

A visual editor for **particle-flux 3.0.0**, React 19 and PixiJS 8.

Requires Node.js 20.19+ or 22.12+ (including newer releases).

```sh
npm ci
npm start
```

Open http://localhost:8080. Eleven starter effects include vortex ribbons, bouncing
embers and fireworks with child effects. The inspector supports:

- **Emitter**: fixed/random intervals, constant or curved particle rates, distance
  emission, burst schedules, effect cycles, simulation speed and capacity replacement.
- **Particle**: lifetime, explicit/shape directions, numeric and color curves,
  Hermite tangents, random between two curves, palettes/RGB ranges, independent
  scale axes and numeric wave paths.
- **Spawn**: Point, Rectangle, Torus, Chain and weighted Mask points; multiple
  shapes, group waves and sequential time/wave traversal.
- **Motion**: initial/inherited velocity, velocity/acceleration curves, drag, speed
  caps, angular speed, noise, orbital/radial motion, temporal oscillation,
  appearance/lifetime by speed, collision response and rendered particle trails.
- **World**: Local/World/Custom spaces and transforms, wind/radial/vortex fields,
  planes and static/moving circle/box obstacles, per-surface reactions, groups,
  masks, named trigger areas, finite child effects and runtime budgets.
- **Texture/Scene**: mixed or uploaded PNG/JPEG/WebP textures, appearance,
  deterministic seed and pointer interaction with the source, moving obstacles,
  fields, trigger areas or custom origin.

Features can be enabled independently; unsupported combinations are rejected
without losing the current project. For example, wave paths exclude force-based
motion, and collisions need World space and obstacles. Enabling particle
collisions selects World space and adds a floor if no obstacles exist. Moving
obstacles use `motion: "linear"`; choose them in Scene → Pointer target to move
them interactively. Config edits restart the preview for immediate feedback.

## Build and preview

Development uses Vite with React Fast Refresh. `npm run dev` is an alias for
`npm start`.

```sh
npm run build
npm run preview
```

The production build is written to `build/`, including source maps. Preview
runs at http://localhost:4173. `npm run build_prod` remains an alias for the
production build, and `npm run deploy` builds and publishes `build/` to GitHub
Pages. Relative asset URLs support deployment under a repository subpath.

## Project and configuration files

- **Export JSON** produces `{emitterConfig, particleConfig}` for particle-flux
  3.0.0. Constructor options (world, fields, colliders, triggers and child effects),
  textures and scene settings are saved with **Complete project** instead.
- Projects use `version: 3`. The serializable `options` object stores field
  definitions in `fields` and child templates in `children`. In
  `src/domain/runtimeOptions.ts`, `runtimeOptions(project.options, viewFactory)`
  creates built-in field instances, transform providers and child factories for
  the fourth argument of `new ParticleEmitter(...)`. Use your own selected
  texture factories. A world-dependent config needs these options to run.
- Config exports omit infinite lifetime, duration, capacity and speed-cap
  defaults. Explicit infinite effect cycles use the string `"Infinity"` because
  JSON has no Infinity number. Revive this with `ConfigService.parse()` (or a
  JSON reviver) before passing it to Flux. Complete projects preserve Infinity
  with the same encoding.
- Imports and autosave restore migrate v2 fields, `timelapses/time`, numeric
  `randomRange` multipliers and speed units automatically. Speed values are
  multiplied by 60; gravity uses the birth speed times 36. Animated speed coupled
  to gravity in v2 has no exact general conversion, so those effects may need
  tuning. The legacy `A*sin(x/B)` path becomes a wave; other string expressions
  produce an actionable error instead of being executed or silently discarded.
- Autosave uses `particle-flux-studio:v3`, with fallback to the old v2 key. v1
  storage remains untouched. Undo/redo, validation and exports include all new
  settings. Bare config imports retain the current textures, world and scene.
- Coordinates are relative to the preview center. Pointer motion supplies live
  world transforms; leaving the preview restores the saved position and resets
  interpolation history. Pointer playback, zoom, bloom and grid are preview-only.

## Architecture

- `src/stores`: observable state snapshots with React `useSyncExternalStore`.
- `src/use-cases`: editing commands, validation boundaries, undo / redo, imports,
  exports and autosave orchestration.
- `src/services`: public-API config validation, persistence / file operations,
  and the Pixi renderer's lifecycle.
- `src/domain`: project types, built-in assets and migrated and native v3 presets.
- `src/ui`: React components and styles. The composition root is `src/context.tsx`.

The preview disables Flux's internal ticker and updates it at a fixed 60 Hz from
the Pixi ticker. Pause freezes simulation; Step advances 1/60 s; Restart rewinds
the seeded sequence. Burst emits a wave even when playback is paused. Long
browser stalls are capped to 100 ms per rendered frame. Renderer teardown
detaches and destroys sprites, filters, observers and event subscriptions;
shared cached textures remain available to other previews.

Shortcuts: **Space** play/pause, **R** restart, **Ctrl/Cmd+Z** undo,
**Ctrl/Cmd+Shift+Z** redo, **Ctrl/Cmd+S** export project.

## Verification

```sh
npm run typecheck
npm test
npm run build_prod
```
