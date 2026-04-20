# F-35 Simulator — Slice 1 (Frontend MVP) Design

**Date:** 2026-04-20
**Scope:** Frontend-only slice covering spec Phases 1, 2, and 4. Backend, persistence, Docker, and integration tests are deferred to later slices.

## Goal

An interactive, high-fidelity browser app showing a procedurally generated F-35 wireframe, bilingual (HE/EN) dashboard, and real-time client-side simulation of flight data, systems, and telemetry.

## Tech Stack (Slice 1)

- Vite + React 18 + TypeScript
- React Three Fiber (+ drei, @react-spring/three)
- Zustand (state)
- Tailwind CSS (with logical properties for RTL)
- Vitest (unit tests for sim rules)

No backend, no database, no Docker in this slice.

## Architecture

Three layers, strict one-way data flow:

1. **State** (`src/state/`) — Zustand store holding `GlobalSimulatorState`. Single source of truth. Pure selectors for derived values.
2. **Sim engine** (`src/sim/`) — `useSimTick` runs a fixed-dt `requestAnimationFrame` loop. Reads store, applies pure rules from `rules.ts`, writes back. Rules are pure functions, framework-free, unit-testable.
3. **View** (`src/components/`) — split into `canvas/` (R3F scene) and `ui/` (dashboard). Components subscribe to store slices; they never mutate except through action creators. Canvas and UI never talk directly.

### Interaction contract

Every UI control dispatches a store action. The sim tick and the canvas animations react independently. Pressing "Afterburner" → `setAfterburner(true)` → fuel drains faster, speed climbs, engine glow intensifies, HUD number rises. One source, many reactions.

## Shared Types

`src/shared/types.ts`:

```ts
export type GlobalSimulatorState = {
  flightData: {
    speedMach: number;        // 0..1.6
    altitudeFt: number;       // 0..50000
    fuelLevel: number;        // 0..100 (%)
    afterburnerActive: boolean;
    throttle: number;         // 0..1
  };
  systems: {
    canopyOpen: boolean;
    gearDeployed: boolean;
    weaponsBayOpen: boolean;
    engineOn: boolean;
  };
  telemetry: {
    ramCoverage: number;      // 0..100 (stealth %)
    sensorFusion: number;     // 0..100
    projectedRangeNm: number; // derived
  };
  ui: {
    language: 'he' | 'en';
    renderMode: 'wireframe' | 'mesh';
    accentColor: string;
    background: 'hangar' | 'sky' | 'void';
  };
};
```

## Simulation Rules

`src/sim/rules.ts` constants:

```
BASE_FUEL_BURN_PCT_PER_SEC = 0.02
AFTERBURNER_MULTIPLIER     = 5.0   // +400% per spec
MAX_MACH                   = 1.6
MAX_ALTITUDE_FT            = 50000
GEAR_DRAG_SPEED_CAP_MACH   = 0.45
CANOPY_OPEN_SPEED_CAP_MACH = 0.1
RANGE_NM_PER_FUEL_PCT      = 15
WEAPONS_BAY_RAM_PENALTY    = 40    // points off ramCoverage while open
```

### Tick behavior

- Fuel: `burn = BASE * (afterburner ? AFTERBURNER_MULTIPLIER : 1) * throttle` per second.
- Speed: approaches `throttle * MAX_MACH * (afterburner ? 1 : 0.85)` via lerp; clamped by open-systems caps.
- Altitude: integrates from `(speed - cruiseFloor)` — simple model.
- Engine off if `fuelLevel <= 0`; speed decays to 0.
- `projectedRangeNm = fuelLevel * RANGE_NM_PER_FUEL_PCT * efficiencyFactor(speedMach)`.
- `ramCoverage = 100 - (weaponsBayOpen ? WEAPONS_BAY_RAM_PENALTY : 0) - (gearDeployed ? 15 : 0) - (canopyOpen ? 25 : 0)`.

## 3D Model (Procedural, No External Assets)

`src/components/canvas/F35.tsx` composes part components. All geometry code-defined.

| Part          | Geometry                                                             | Animated |
|---------------|----------------------------------------------------------------------|----------|
| Fuselage      | Tapered `CylinderGeometry` + nose `ConeGeometry`                     | No       |
| Wings         | Two `ExtrudeGeometry` from swept trapezoid shapes                    | No       |
| Tail          | Twin canted vertical stabs + horizontal stabs (angled boxes)         | No       |
| Canopy        | Scaled clipped `SphereGeometry`; pivots on hinge behind cockpit      | Yes      |
| Gear (×3)     | Cylinder strut + torus wheel; rotate-translate into wells            | Yes      |
| Weapons bay   | Two door panels, hinge-rotate outward                                | Yes      |

Animations via `@react-spring/three` — declarative interpolation between open/closed, driven by store state.

**Render mode**: `wireframe` → `<meshBasicMaterial wireframe />`; `mesh` → `<meshStandardMaterial />`. Accent color applied to both.

**Perf**: memoized geometries, no per-frame allocation, `<Perf/>` monitor in dev. Target 60fps.

## Dashboard UI

CSS grid viewport layout:

```
┌─────────┬───────────────────┬─────────┐
│  LEFT   │                   │  RIGHT  │
│ SIDEBAR │   3D CANVAS       │ SIDEBAR │
│ (stats) │   (centered)      │(toggles)│
├─────────┴───────────────────┴─────────┤
│       BOTTOM BAR (design tweaks)      │
└───────────────────────────────────────┘
```

- **Left**: `StatCard` list — Length 15.7 m, Height 4.38 m, Wingspan 10.7 m, Max Speed 1.6 Mach, Range (live), Weight 13.3 t. Live-changing values animate.
- **Right**: `Toggle` rows for Canopy, Gear, Weapons Bay, Engine. `ActionButton`s — Afterburner (press-and-hold), Deploy Gear, Open Canopy.
- **Bottom**: accent color picker, background selector, render mode toggle, language toggle (HE/EN).

## i18n

`src/i18n/`:

- `en.ts` / `he.ts` — flat key maps (`stats.length`, `controls.afterburner`, …)
- `useT()` hook exposes `t(key)` and `lang`
- Root `<div dir={lang === 'he' ? 'rtl' : 'ltr'}>`; Tailwind logical properties (`ps-*`, `pe-*`, `ms-*`, `me-*`) auto-flip
- Hebrew font (Heebo or Rubik) conditionally loaded

## File Layout

```
src/
  shared/types.ts
  state/store.ts
  sim/
    rules.ts
    useSimTick.ts
  components/
    canvas/
      Scene.tsx
      F35.tsx
      parts/{Fuselage,Wings,Tail,Canopy,Gear,WeaponsBay}.tsx
    ui/
      LeftSidebar.tsx
      RightSidebar.tsx
      BottomBar.tsx
      StatCard.tsx
      Toggle.tsx
      ActionButton.tsx
  i18n/
    useT.ts
    en.ts
    he.ts
  App.tsx
  main.tsx
```

## Testing

- Vitest unit tests for `rules.ts` (fuel burn, speed caps, range, ram coverage).
- Manual smoke: 60fps in canvas, HE/EN flip, each toggle animates its part.

## Out of Scope (later slices)

- Node/Express backend, PostgreSQL, mission log persistence
- Docker
- E2E integration tests
- Multiplayer / sockets
