# F-35 Simulator Slice 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a frontend-only, bilingual (HE/EN), procedurally rendered F-35 wireframe simulator with real-time client-side telemetry.

**Architecture:** Vite + React + TS app. Zustand store is the single source of truth. A pure-function sim engine ticks on rAF and writes back to the store. R3F canvas and Tailwind UI both subscribe to the store; they never communicate directly.

**Tech Stack:** Vite, React 18, TypeScript, React Three Fiber, @react-three/drei, @react-spring/three, Zustand, Tailwind CSS, Vitest.

---

## Task 1: Project scaffolding

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.node.json`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/index.css`, `tailwind.config.js`, `postcss.config.js`, `.gitignore`

- [ ] **Step 1: Init repo and Vite project**

Run from `/Users/orareny/Desktop/F-35 Simulator`:

```bash
git init
npm create vite@latest . -- --template react-ts
```

When prompted about non-empty directory, choose "Ignore files and continue".

- [ ] **Step 2: Install dependencies**

```bash
npm install three @react-three/fiber @react-three/drei @react-spring/three zustand
npm install -D tailwindcss postcss autoprefixer vitest @testing-library/react @testing-library/jest-dom jsdom @types/three
npx tailwindcss init -p
```

- [ ] **Step 3: Configure Tailwind**

Overwrite `tailwind.config.js`:

```js
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        he: ['Heebo', 'Rubik', 'system-ui', 'sans-serif'],
      },
      colors: {
        hud: { bg: '#0a0e13', panel: '#0f1620', line: '#1e2a3a', accent: '#63d2ff', warn: '#ffb547', danger: '#ff4d4d' },
      },
    },
  },
  plugins: [],
};
```

Overwrite `src/index.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Heebo:wght@400;600;700&display=swap');

html, body, #root { height: 100%; margin: 0; background: #0a0e13; color: #e6edf3; }
body { font-family: Inter, system-ui, sans-serif; }
[dir="rtl"] body { font-family: Heebo, Rubik, system-ui, sans-serif; }
```

- [ ] **Step 4: Configure Vitest**

Overwrite `vite.config.ts`:

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test-setup.ts'],
  },
});
```

Create `src/test-setup.ts`:

```ts
import '@testing-library/jest-dom';
```

Add to `tsconfig.json` `compilerOptions.types`: `["vitest/globals", "@testing-library/jest-dom"]`.

- [ ] **Step 5: Verify dev server boots**

```bash
npm run dev
```

Expected: Vite server starts at `http://localhost:5173` without errors. Stop with Ctrl+C.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "chore: scaffold Vite+React+TS+Tailwind+R3F project"
```

---

## Task 2: Shared types

**Files:**
- Create: `src/shared/types.ts`

- [ ] **Step 1: Write the types file**

```ts
export type Language = 'he' | 'en';
export type RenderMode = 'wireframe' | 'mesh';
export type Background = 'hangar' | 'sky' | 'void';

export type FlightData = {
  speedMach: number;
  altitudeFt: number;
  fuelLevel: number;
  afterburnerActive: boolean;
  throttle: number;
};

export type Systems = {
  canopyOpen: boolean;
  gearDeployed: boolean;
  weaponsBayOpen: boolean;
  engineOn: boolean;
};

export type Telemetry = {
  ramCoverage: number;
  sensorFusion: number;
  projectedRangeNm: number;
};

export type UiState = {
  language: Language;
  renderMode: RenderMode;
  accentColor: string;
  background: Background;
};

export type GlobalSimulatorState = {
  flightData: FlightData;
  systems: Systems;
  telemetry: Telemetry;
  ui: UiState;
};
```

- [ ] **Step 2: Commit**

```bash
git add src/shared/types.ts
git commit -m "feat: add GlobalSimulatorState shared types"
```

---

## Task 3: Sim rules (pure functions, TDD)

**Files:**
- Create: `src/sim/rules.ts`
- Test: `src/sim/rules.test.ts`

- [ ] **Step 1: Write the failing tests**

`src/sim/rules.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import {
  fuelBurnPerSec,
  nextSpeed,
  projectedRange,
  ramCoverage,
  speedCapForSystems,
  CONSTANTS,
} from './rules';

describe('fuelBurnPerSec', () => {
  it('returns base rate at throttle 1 without afterburner', () => {
    expect(fuelBurnPerSec(1, false)).toBeCloseTo(CONSTANTS.BASE_FUEL_BURN_PCT_PER_SEC);
  });
  it('multiplies by AFTERBURNER_MULTIPLIER when active', () => {
    expect(fuelBurnPerSec(1, true)).toBeCloseTo(
      CONSTANTS.BASE_FUEL_BURN_PCT_PER_SEC * CONSTANTS.AFTERBURNER_MULTIPLIER
    );
  });
  it('scales linearly with throttle', () => {
    expect(fuelBurnPerSec(0.5, false)).toBeCloseTo(CONSTANTS.BASE_FUEL_BURN_PCT_PER_SEC * 0.5);
  });
  it('is zero at throttle 0', () => {
    expect(fuelBurnPerSec(0, true)).toBe(0);
  });
});

describe('speedCapForSystems', () => {
  it('returns MAX_MACH with everything closed', () => {
    expect(speedCapForSystems({ canopyOpen: false, gearDeployed: false, weaponsBayOpen: false, engineOn: true })).toBe(CONSTANTS.MAX_MACH);
  });
  it('caps at GEAR cap when gear deployed', () => {
    expect(speedCapForSystems({ canopyOpen: false, gearDeployed: true, weaponsBayOpen: false, engineOn: true })).toBe(CONSTANTS.GEAR_DRAG_SPEED_CAP_MACH);
  });
  it('caps at CANOPY cap when canopy open (lower than gear)', () => {
    expect(speedCapForSystems({ canopyOpen: true, gearDeployed: true, weaponsBayOpen: false, engineOn: true })).toBe(CONSTANTS.CANOPY_OPEN_SPEED_CAP_MACH);
  });
  it('returns 0 when engine off', () => {
    expect(speedCapForSystems({ canopyOpen: false, gearDeployed: false, weaponsBayOpen: false, engineOn: false })).toBe(0);
  });
});

describe('nextSpeed', () => {
  it('ramps up toward target at throttle 1', () => {
    const next = nextSpeed(0, 1, false, CONSTANTS.MAX_MACH, 0.1);
    expect(next).toBeGreaterThan(0);
    expect(next).toBeLessThanOrEqual(CONSTANTS.MAX_MACH);
  });
  it('never exceeds cap', () => {
    const next = nextSpeed(CONSTANTS.MAX_MACH, 1, true, CONSTANTS.GEAR_DRAG_SPEED_CAP_MACH, 1);
    expect(next).toBeLessThanOrEqual(CONSTANTS.GEAR_DRAG_SPEED_CAP_MACH);
  });
  it('decays toward 0 when cap is 0 (engine off)', () => {
    const next = nextSpeed(1.0, 1, false, 0, 0.1);
    expect(next).toBeLessThan(1.0);
  });
});

describe('projectedRange', () => {
  it('is zero when fuel is zero', () => {
    expect(projectedRange(0, 0.8)).toBe(0);
  });
  it('scales with fuel', () => {
    expect(projectedRange(100, 0.8)).toBeGreaterThan(projectedRange(50, 0.8));
  });
});

describe('ramCoverage', () => {
  it('is 100 when all stealth-relevant systems closed', () => {
    expect(ramCoverage({ canopyOpen: false, gearDeployed: false, weaponsBayOpen: false, engineOn: true })).toBe(100);
  });
  it('applies weapons bay penalty', () => {
    expect(ramCoverage({ canopyOpen: false, gearDeployed: false, weaponsBayOpen: true, engineOn: true })).toBe(100 - CONSTANTS.WEAPONS_BAY_RAM_PENALTY);
  });
  it('stacks penalties', () => {
    expect(ramCoverage({ canopyOpen: true, gearDeployed: true, weaponsBayOpen: true, engineOn: true })).toBe(100 - CONSTANTS.WEAPONS_BAY_RAM_PENALTY - 15 - 25);
  });
});
```

- [ ] **Step 2: Run to verify failure**

```bash
npx vitest run src/sim/rules.test.ts
```

Expected: FAIL, module `./rules` not found.

- [ ] **Step 3: Implement rules**

`src/sim/rules.ts`:

```ts
import type { Systems } from '../shared/types';

export const CONSTANTS = {
  BASE_FUEL_BURN_PCT_PER_SEC: 0.02,
  AFTERBURNER_MULTIPLIER: 5.0,
  MAX_MACH: 1.6,
  MAX_ALTITUDE_FT: 50000,
  GEAR_DRAG_SPEED_CAP_MACH: 0.45,
  CANOPY_OPEN_SPEED_CAP_MACH: 0.1,
  RANGE_NM_PER_FUEL_PCT: 15,
  WEAPONS_BAY_RAM_PENALTY: 40,
  GEAR_RAM_PENALTY: 15,
  CANOPY_RAM_PENALTY: 25,
  SPEED_LERP_RATE: 0.8,
  ALT_FT_PER_MACH_PER_SEC: 400,
} as const;

export function fuelBurnPerSec(throttle: number, afterburner: boolean): number {
  const mul = afterburner ? CONSTANTS.AFTERBURNER_MULTIPLIER : 1;
  return CONSTANTS.BASE_FUEL_BURN_PCT_PER_SEC * mul * throttle;
}

export function speedCapForSystems(s: Systems): number {
  if (!s.engineOn) return 0;
  let cap = CONSTANTS.MAX_MACH;
  if (s.gearDeployed) cap = Math.min(cap, CONSTANTS.GEAR_DRAG_SPEED_CAP_MACH);
  if (s.canopyOpen) cap = Math.min(cap, CONSTANTS.CANOPY_OPEN_SPEED_CAP_MACH);
  return cap;
}

export function nextSpeed(current: number, throttle: number, afterburner: boolean, cap: number, dt: number): number {
  const target = Math.min(cap, throttle * CONSTANTS.MAX_MACH * (afterburner ? 1 : 0.85));
  const k = 1 - Math.exp(-CONSTANTS.SPEED_LERP_RATE * dt);
  const next = current + (target - current) * k;
  return Math.max(0, Math.min(next, cap));
}

export function projectedRange(fuelPct: number, speedMach: number): number {
  if (fuelPct <= 0) return 0;
  const efficiency = speedMach < 0.9 ? 1 : 0.6;
  return fuelPct * CONSTANTS.RANGE_NM_PER_FUEL_PCT * efficiency;
}

export function ramCoverage(s: Systems): number {
  let v = 100;
  if (s.weaponsBayOpen) v -= CONSTANTS.WEAPONS_BAY_RAM_PENALTY;
  if (s.gearDeployed) v -= CONSTANTS.GEAR_RAM_PENALTY;
  if (s.canopyOpen) v -= CONSTANTS.CANOPY_RAM_PENALTY;
  return Math.max(0, v);
}
```

- [ ] **Step 4: Run tests to verify pass**

```bash
npx vitest run src/sim/rules.test.ts
```

Expected: PASS (all assertions green).

- [ ] **Step 5: Commit**

```bash
git add src/sim/rules.ts src/sim/rules.test.ts
git commit -m "feat: add pure sim rules with tests"
```

---

## Task 4: Zustand store

**Files:**
- Create: `src/state/store.ts`

- [ ] **Step 1: Implement the store**

```ts
import { create } from 'zustand';
import type { GlobalSimulatorState } from '../shared/types';

type Actions = {
  setThrottle: (v: number) => void;
  setAfterburner: (v: boolean) => void;
  toggleCanopy: () => void;
  toggleGear: () => void;
  toggleWeaponsBay: () => void;
  toggleEngine: () => void;
  setLanguage: (lang: 'he' | 'en') => void;
  setRenderMode: (m: 'wireframe' | 'mesh') => void;
  setAccentColor: (c: string) => void;
  setBackground: (b: 'hangar' | 'sky' | 'void') => void;
  applyTick: (patch: Partial<GlobalSimulatorState['flightData']> & { telemetry?: Partial<GlobalSimulatorState['telemetry']>; systems?: Partial<GlobalSimulatorState['systems']> }) => void;
  reset: () => void;
};

const initial: GlobalSimulatorState = {
  flightData: { speedMach: 0, altitudeFt: 0, fuelLevel: 100, afterburnerActive: false, throttle: 0.3 },
  systems: { canopyOpen: false, gearDeployed: true, weaponsBayOpen: false, engineOn: true },
  telemetry: { ramCoverage: 85, sensorFusion: 92, projectedRangeNm: 1500 },
  ui: { language: 'en', renderMode: 'wireframe', accentColor: '#63d2ff', background: 'void' },
};

export const useSim = create<GlobalSimulatorState & Actions>((set) => ({
  ...initial,
  setThrottle: (v) => set((s) => ({ flightData: { ...s.flightData, throttle: Math.max(0, Math.min(1, v)) } })),
  setAfterburner: (v) => set((s) => ({ flightData: { ...s.flightData, afterburnerActive: v } })),
  toggleCanopy: () => set((s) => ({ systems: { ...s.systems, canopyOpen: !s.systems.canopyOpen } })),
  toggleGear: () => set((s) => ({ systems: { ...s.systems, gearDeployed: !s.systems.gearDeployed } })),
  toggleWeaponsBay: () => set((s) => ({ systems: { ...s.systems, weaponsBayOpen: !s.systems.weaponsBayOpen } })),
  toggleEngine: () => set((s) => ({ systems: { ...s.systems, engineOn: !s.systems.engineOn } })),
  setLanguage: (lang) => set((s) => ({ ui: { ...s.ui, language: lang } })),
  setRenderMode: (m) => set((s) => ({ ui: { ...s.ui, renderMode: m } })),
  setAccentColor: (c) => set((s) => ({ ui: { ...s.ui, accentColor: c } })),
  setBackground: (b) => set((s) => ({ ui: { ...s.ui, background: b } })),
  applyTick: (patch) => set((s) => ({
    flightData: { ...s.flightData, ...patch },
    telemetry: patch.telemetry ? { ...s.telemetry, ...patch.telemetry } : s.telemetry,
    systems: patch.systems ? { ...s.systems, ...patch.systems } : s.systems,
  })),
  reset: () => set(initial),
}));
```

- [ ] **Step 2: Commit**

```bash
git add src/state/store.ts
git commit -m "feat: add zustand store with actions"
```

---

## Task 5: Sim tick hook

**Files:**
- Create: `src/sim/useSimTick.ts`

- [ ] **Step 1: Implement the tick**

```ts
import { useEffect, useRef } from 'react';
import { useSim } from '../state/store';
import { CONSTANTS, fuelBurnPerSec, nextSpeed, projectedRange, ramCoverage, speedCapForSystems } from './rules';

export function useSimTick() {
  const lastRef = useRef<number | null>(null);

  useEffect(() => {
    let raf = 0;
    const loop = (t: number) => {
      const last = lastRef.current;
      lastRef.current = t;
      const dt = last == null ? 0 : Math.min(0.1, (t - last) / 1000);
      if (dt > 0) tick(dt);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
}

function tick(dt: number) {
  const s = useSim.getState();
  const { flightData, systems } = s;

  const cap = speedCapForSystems(systems);
  const burn = systems.engineOn && flightData.fuelLevel > 0
    ? fuelBurnPerSec(flightData.throttle, flightData.afterburnerActive) * dt
    : 0;
  const fuelLevel = Math.max(0, flightData.fuelLevel - burn);
  const engineOn = fuelLevel > 0 ? systems.engineOn : false;

  const speedMach = nextSpeed(flightData.speedMach, flightData.throttle, flightData.afterburnerActive, engineOn ? cap : 0, dt);
  const altitudeFt = Math.max(0, Math.min(
    CONSTANTS.MAX_ALTITUDE_FT,
    flightData.altitudeFt + (speedMach - 0.2) * CONSTANTS.ALT_FT_PER_MACH_PER_SEC * dt
  ));

  useSim.setState({
    flightData: { ...flightData, fuelLevel, speedMach, altitudeFt },
    systems: { ...systems, engineOn },
    telemetry: {
      ramCoverage: ramCoverage(systems),
      sensorFusion: engineOn ? 92 : 40,
      projectedRangeNm: projectedRange(fuelLevel, speedMach),
    },
  });
}
```

- [ ] **Step 2: Commit**

```bash
git add src/sim/useSimTick.ts
git commit -m "feat: add rAF-driven sim tick"
```

---

## Task 6: i18n

**Files:**
- Create: `src/i18n/en.ts`, `src/i18n/he.ts`, `src/i18n/useT.ts`

- [ ] **Step 1: Create translation files**

`src/i18n/en.ts`:

```ts
export const en = {
  title: 'F-35 Lightning II — System Explorer',
  stats: {
    length: 'Length',
    height: 'Height',
    wingspan: 'Wingspan',
    maxSpeed: 'Max Speed',
    range: 'Range',
    weight: 'Weight',
    altitude: 'Altitude',
    fuel: 'Fuel',
    speed: 'Speed',
    ramCoverage: 'RAM Coverage',
    sensorFusion: 'Sensor Fusion',
  },
  systems: { canopy: 'Canopy', gear: 'Landing Gear', weapons: 'Weapons Bay', engine: 'Engine' },
  controls: { afterburner: 'Afterburner', throttle: 'Throttle', reset: 'Reset' },
  design: { color: 'Accent', background: 'Background', mode: 'Render Mode', wireframe: 'Wireframe', mesh: 'Mesh', hangar: 'Hangar', sky: 'Sky', void: 'Void' },
  lang: { switch: 'עברית' },
} as const;
export type Dict = typeof en;
```

`src/i18n/he.ts`:

```ts
import type { Dict } from './en';
export const he: Dict = {
  title: 'F-35 Lightning II — חוקר המערכות',
  stats: {
    length: 'אורך',
    height: 'גובה',
    wingspan: 'מוטת כנפיים',
    maxSpeed: 'מהירות מרבית',
    range: 'טווח',
    weight: 'משקל',
    altitude: 'גובה טיסה',
    fuel: 'דלק',
    speed: 'מהירות',
    ramCoverage: 'כיסוי RAM',
    sensorFusion: 'איחוד חיישנים',
  },
  systems: { canopy: 'כיפה', gear: 'כן נחיתה', weapons: 'תא נשק', engine: 'מנוע' },
  controls: { afterburner: 'מבער אחורי', throttle: 'מצערת', reset: 'איפוס' },
  design: { color: 'צבע', background: 'רקע', mode: 'מצב הצגה', wireframe: 'תיל', mesh: 'מלא', hangar: 'מוסך', sky: 'שמיים', void: 'ריק' },
  lang: { switch: 'English' },
};
```

- [ ] **Step 2: Create useT hook**

`src/i18n/useT.ts`:

```ts
import { useSim } from '../state/store';
import { en } from './en';
import { he } from './he';

export function useT() {
  const lang = useSim((s) => s.ui.language);
  const dict = lang === 'he' ? he : en;
  return { t: dict, lang, dir: lang === 'he' ? ('rtl' as const) : ('ltr' as const) };
}
```

- [ ] **Step 3: Commit**

```bash
git add src/i18n
git commit -m "feat: add EN/HE dictionaries and useT hook"
```

---

## Task 7: Canvas parts — Fuselage, Wings, Tail

**Files:**
- Create: `src/components/canvas/parts/Fuselage.tsx`, `Wings.tsx`, `Tail.tsx`
- Create: `src/components/canvas/materials.ts`

- [ ] **Step 1: Shared material helper**

`src/components/canvas/materials.ts`:

```tsx
import { useSim } from '../../state/store';

export function useAircraftMaterial() {
  const mode = useSim((s) => s.ui.renderMode);
  const color = useSim((s) => s.ui.accentColor);
  if (mode === 'wireframe') {
    return <meshBasicMaterial wireframe color={color} />;
  }
  return <meshStandardMaterial color={color} metalness={0.6} roughness={0.35} />;
}
```

- [ ] **Step 2: Fuselage**

`src/components/canvas/parts/Fuselage.tsx`:

```tsx
import { useAircraftMaterial } from '../materials';

export function Fuselage() {
  const mat = useAircraftMaterial();
  return (
    <group>
      <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.6, 0.4, 6, 16]} />
        {mat}
      </mesh>
      <mesh position={[3.5, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.4, 2, 16]} />
        {mat}
      </mesh>
      <mesh position={[-3.5, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <coneGeometry args={[0.6, 1.2, 16]} />
        {mat}
      </mesh>
    </group>
  );
}
```

- [ ] **Step 3: Wings**

`src/components/canvas/parts/Wings.tsx`:

```tsx
import { useMemo } from 'react';
import * as THREE from 'three';
import { useAircraftMaterial } from '../materials';

function wingShape() {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(3, -1.2);
  s.lineTo(3.4, -1.6);
  s.lineTo(0.8, -1.6);
  s.lineTo(0, 0);
  return s;
}

export function Wings() {
  const mat = useAircraftMaterial();
  const geom = useMemo(() => new THREE.ExtrudeGeometry(wingShape(), { depth: 0.1, bevelEnabled: false }), []);
  return (
    <group position={[0, 0, 0]}>
      <mesh geometry={geom} position={[0, 0, 0.05]}>{mat}</mesh>
      <mesh geometry={geom} position={[0, 0, -0.15]} scale={[1, -1, 1]}>{mat}</mesh>
    </group>
  );
}
```

- [ ] **Step 4: Tail**

`src/components/canvas/parts/Tail.tsx`:

```tsx
import { useAircraftMaterial } from '../materials';

export function Tail() {
  const mat = useAircraftMaterial();
  return (
    <group position={[-2.8, 0, 0]}>
      <mesh position={[0, 0.8, 0.5]} rotation={[0, 0, -0.2]}>
        <boxGeometry args={[1.2, 1.4, 0.08]} />
        {mat}
      </mesh>
      <mesh position={[0, 0.8, -0.5]} rotation={[0, 0, -0.2]}>
        <boxGeometry args={[1.2, 1.4, 0.08]} />
        {mat}
      </mesh>
      <mesh position={[0, 0, 0.9]} rotation={[0, 0, 0]}>
        <boxGeometry args={[1.3, 0.08, 0.9]} />
        {mat}
      </mesh>
      <mesh position={[0, 0, -0.9]}>
        <boxGeometry args={[1.3, 0.08, 0.9]} />
        {mat}
      </mesh>
    </group>
  );
}
```

- [ ] **Step 5: Commit**

```bash
git add src/components/canvas
git commit -m "feat: add fuselage, wings, tail meshes"
```

---

## Task 8: Canvas parts — Canopy, Gear, WeaponsBay (animated)

**Files:**
- Create: `src/components/canvas/parts/Canopy.tsx`, `Gear.tsx`, `WeaponsBay.tsx`

- [ ] **Step 1: Canopy (rotates open)**

`src/components/canvas/parts/Canopy.tsx`:

```tsx
import { useSpring, a } from '@react-spring/three';
import { useSim } from '../../../state/store';
import { useAircraftMaterial } from '../materials';

export function Canopy() {
  const open = useSim((s) => s.systems.canopyOpen);
  const { rot } = useSpring({ rot: open ? -0.9 : 0, config: { mass: 1, tension: 120, friction: 18 } });
  const mat = useAircraftMaterial();
  return (
    <a.group position={[1.6, 0.55, 0]} rotation-z={rot as unknown as number}>
      <mesh position={[-0.5, 0.1, 0]} scale={[1.2, 0.4, 0.7]}>
        <sphereGeometry args={[0.6, 20, 16]} />
        {mat}
      </mesh>
    </a.group>
  );
}
```

- [ ] **Step 2: Gear (extends down)**

`src/components/canvas/parts/Gear.tsx`:

```tsx
import { useSpring, a } from '@react-spring/three';
import { useSim } from '../../../state/store';
import { useAircraftMaterial } from '../materials';

function Strut({ x, z, deployed }: { x: number; z: number; deployed: boolean }) {
  const mat = useAircraftMaterial();
  const { y } = useSpring({ y: deployed ? -0.8 : 0.1, config: { tension: 140, friction: 20 } });
  return (
    <a.group position-x={x} position-z={z} position-y={y as unknown as number}>
      <mesh>
        <cylinderGeometry args={[0.04, 0.04, 0.8, 8]} />
        {mat}
      </mesh>
      <mesh position={[0, -0.45, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.15, 0.06, 8, 16]} />
        {mat}
      </mesh>
    </a.group>
  );
}

export function Gear() {
  const deployed = useSim((s) => s.systems.gearDeployed);
  return (
    <group>
      <Strut x={2.2} z={0} deployed={deployed} />
      <Strut x={-0.5} z={0.8} deployed={deployed} />
      <Strut x={-0.5} z={-0.8} deployed={deployed} />
    </group>
  );
}
```

- [ ] **Step 3: Weapons bay (split doors)**

`src/components/canvas/parts/WeaponsBay.tsx`:

```tsx
import { useSpring, a } from '@react-spring/three';
import { useSim } from '../../../state/store';
import { useAircraftMaterial } from '../materials';

export function WeaponsBay() {
  const open = useSim((s) => s.systems.weaponsBayOpen);
  const mat = useAircraftMaterial();
  const { rot } = useSpring({ rot: open ? 1.0 : 0, config: { tension: 100, friction: 18 } });
  return (
    <group position={[0.2, -0.45, 0]}>
      <a.mesh position={[0, 0, 0.3]} rotation-x={rot as unknown as number}>
        <boxGeometry args={[1.6, 0.03, 0.55]} />
        {mat}
      </a.mesh>
      <a.mesh position={[0, 0, -0.3]} rotation-x={rot.to((r) => -r) as unknown as number}>
        <boxGeometry args={[1.6, 0.03, 0.55]} />
        {mat}
      </a.mesh>
    </group>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add src/components/canvas/parts
git commit -m "feat: add animated canopy, gear, weapons bay"
```

---

## Task 9: Composite F35 + Scene

**Files:**
- Create: `src/components/canvas/F35.tsx`, `src/components/canvas/Scene.tsx`

- [ ] **Step 1: F35 composite**

`src/components/canvas/F35.tsx`:

```tsx
import { Fuselage } from './parts/Fuselage';
import { Wings } from './parts/Wings';
import { Tail } from './parts/Tail';
import { Canopy } from './parts/Canopy';
import { Gear } from './parts/Gear';
import { WeaponsBay } from './parts/WeaponsBay';

export function F35() {
  return (
    <group>
      <Fuselage />
      <Wings />
      <Tail />
      <Canopy />
      <Gear />
      <WeaponsBay />
    </group>
  );
}
```

- [ ] **Step 2: Scene with camera, lights, background**

`src/components/canvas/Scene.tsx`:

```tsx
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid } from '@react-three/drei';
import { useSim } from '../../state/store';
import { F35 } from './F35';

function Backdrop() {
  const bg = useSim((s) => s.ui.background);
  if (bg === 'void') return <color attach="background" args={['#0a0e13']} />;
  if (bg === 'sky') return <color attach="background" args={['#5aa6d1']} />;
  return <color attach="background" args={['#1a1f2a']} />;
}

export function Scene() {
  return (
    <Canvas camera={{ position: [6, 4, 6], fov: 45 }} dpr={[1, 2]} gl={{ antialias: true }}>
      <Backdrop />
      <ambientLight intensity={0.6} />
      <directionalLight position={[8, 10, 5]} intensity={0.8} />
      <Grid args={[20, 20]} position={[0, -1.5, 0]} cellColor="#1e2a3a" sectionColor="#2a3a50" fadeDistance={30} />
      <F35 />
      <OrbitControls enablePan={false} />
    </Canvas>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/canvas/F35.tsx src/components/canvas/Scene.tsx
git commit -m "feat: compose F35 scene with camera/lights/backdrop"
```

---

## Task 10: UI primitives

**Files:**
- Create: `src/components/ui/StatCard.tsx`, `Toggle.tsx`, `ActionButton.tsx`

- [ ] **Step 1: StatCard**

`src/components/ui/StatCard.tsx`:

```tsx
type Props = { label: string; value: string | number; unit?: string; live?: boolean };
export function StatCard({ label, value, unit, live }: Props) {
  return (
    <div className="rounded-md bg-hud-panel/80 border border-hud-line px-3 py-2">
      <div className="text-xs uppercase tracking-wider text-hud-accent/70">{label}</div>
      <div className="mt-1 font-mono text-lg text-white flex items-baseline gap-1">
        <span>{typeof value === 'number' ? value.toFixed(1) : value}</span>
        {unit && <span className="text-xs text-hud-accent/60">{unit}</span>}
        {live && <span className="ms-auto h-2 w-2 rounded-full bg-hud-accent animate-pulse" />}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Toggle**

`src/components/ui/Toggle.tsx`:

```tsx
type Props = { label: string; on: boolean; onChange: () => void };
export function Toggle({ label, on, onChange }: Props) {
  return (
    <button
      onClick={onChange}
      className={`w-full flex items-center justify-between px-3 py-2 rounded-md border transition ${on ? 'border-hud-accent bg-hud-accent/10 text-hud-accent' : 'border-hud-line bg-hud-panel text-white/80'}`}
    >
      <span className="text-sm">{label}</span>
      <span className={`h-2 w-2 rounded-full ${on ? 'bg-hud-accent' : 'bg-white/30'}`} />
    </button>
  );
}
```

- [ ] **Step 3: ActionButton**

`src/components/ui/ActionButton.tsx`:

```tsx
import { PropsWithChildren } from 'react';
type Props = PropsWithChildren<{ onPress?: () => void; onRelease?: () => void; tone?: 'default' | 'warn' | 'danger' }>;
export function ActionButton({ children, onPress, onRelease, tone = 'default' }: Props) {
  const toneClass = tone === 'warn' ? 'border-hud-warn text-hud-warn hover:bg-hud-warn/10'
    : tone === 'danger' ? 'border-hud-danger text-hud-danger hover:bg-hud-danger/10'
    : 'border-hud-accent text-hud-accent hover:bg-hud-accent/10';
  return (
    <button
      onPointerDown={onPress}
      onPointerUp={onRelease}
      onPointerLeave={onRelease}
      className={`w-full px-3 py-2 rounded-md border bg-hud-panel select-none text-sm uppercase tracking-wider ${toneClass}`}
    >
      {children}
    </button>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add src/components/ui
git commit -m "feat: add StatCard, Toggle, ActionButton primitives"
```

---

## Task 11: Sidebars and BottomBar

**Files:**
- Create: `src/components/ui/LeftSidebar.tsx`, `RightSidebar.tsx`, `BottomBar.tsx`

- [ ] **Step 1: LeftSidebar (stats)**

`src/components/ui/LeftSidebar.tsx`:

```tsx
import { useSim } from '../../state/store';
import { useT } from '../../i18n/useT';
import { StatCard } from './StatCard';

export function LeftSidebar() {
  const { t } = useT();
  const flight = useSim((s) => s.flightData);
  const telemetry = useSim((s) => s.telemetry);
  return (
    <aside className="flex flex-col gap-2 p-3 bg-hud-bg border-e border-hud-line overflow-y-auto">
      <h2 className="text-xs uppercase tracking-widest text-hud-accent/80 mb-1">F-35A</h2>
      <StatCard label={t.stats.length} value="15.7" unit="m" />
      <StatCard label={t.stats.height} value="4.38" unit="m" />
      <StatCard label={t.stats.wingspan} value="10.7" unit="m" />
      <StatCard label={t.stats.maxSpeed} value="1.6" unit="Mach" />
      <StatCard label={t.stats.weight} value="13.3" unit="t" />
      <div className="h-px bg-hud-line my-2" />
      <StatCard label={t.stats.speed} value={flight.speedMach} unit="M" live />
      <StatCard label={t.stats.altitude} value={Math.round(flight.altitudeFt)} unit="ft" live />
      <StatCard label={t.stats.fuel} value={flight.fuelLevel} unit="%" live />
      <StatCard label={t.stats.range} value={Math.round(telemetry.projectedRangeNm)} unit="nm" live />
      <StatCard label={t.stats.ramCoverage} value={telemetry.ramCoverage} unit="%" />
      <StatCard label={t.stats.sensorFusion} value={telemetry.sensorFusion} unit="%" />
    </aside>
  );
}
```

- [ ] **Step 2: RightSidebar (systems + actions)**

`src/components/ui/RightSidebar.tsx`:

```tsx
import { useSim } from '../../state/store';
import { useT } from '../../i18n/useT';
import { Toggle } from './Toggle';
import { ActionButton } from './ActionButton';

export function RightSidebar() {
  const { t } = useT();
  const systems = useSim((s) => s.systems);
  const api = useSim();
  return (
    <aside className="flex flex-col gap-2 p-3 bg-hud-bg border-s border-hud-line overflow-y-auto">
      <h2 className="text-xs uppercase tracking-widest text-hud-accent/80 mb-1">Systems</h2>
      <Toggle label={t.systems.canopy} on={systems.canopyOpen} onChange={api.toggleCanopy} />
      <Toggle label={t.systems.gear} on={systems.gearDeployed} onChange={api.toggleGear} />
      <Toggle label={t.systems.weapons} on={systems.weaponsBayOpen} onChange={api.toggleWeaponsBay} />
      <Toggle label={t.systems.engine} on={systems.engineOn} onChange={api.toggleEngine} />
      <div className="h-px bg-hud-line my-2" />
      <ActionButton tone="warn" onPress={() => api.setAfterburner(true)} onRelease={() => api.setAfterburner(false)}>
        {t.controls.afterburner}
      </ActionButton>
      <label className="text-xs uppercase tracking-wider text-white/60 mt-2">{t.controls.throttle}</label>
      <input type="range" min={0} max={1} step={0.01}
        value={useSim.getState().flightData.throttle}
        onChange={(e) => api.setThrottle(parseFloat(e.target.value))}
        className="accent-hud-accent" />
      <ActionButton tone="danger" onPress={api.reset}>{t.controls.reset}</ActionButton>
    </aside>
  );
}
```

- [ ] **Step 3: BottomBar (design tweaks + language)**

`src/components/ui/BottomBar.tsx`:

```tsx
import { useSim } from '../../state/store';
import { useT } from '../../i18n/useT';

export function BottomBar() {
  const { t } = useT();
  const ui = useSim((s) => s.ui);
  const api = useSim();
  return (
    <div className="flex items-center gap-4 px-4 py-2 bg-hud-bg border-t border-hud-line text-sm">
      <label className="flex items-center gap-2">
        <span className="text-white/60 uppercase text-xs tracking-wider">{t.design.color}</span>
        <input type="color" value={ui.accentColor} onChange={(e) => api.setAccentColor(e.target.value)} className="h-6 w-8 bg-transparent border border-hud-line rounded" />
      </label>
      <label className="flex items-center gap-2">
        <span className="text-white/60 uppercase text-xs tracking-wider">{t.design.background}</span>
        <select value={ui.background} onChange={(e) => api.setBackground(e.target.value as any)} className="bg-hud-panel border border-hud-line rounded px-2 py-1">
          <option value="void">{t.design.void}</option>
          <option value="hangar">{t.design.hangar}</option>
          <option value="sky">{t.design.sky}</option>
        </select>
      </label>
      <label className="flex items-center gap-2">
        <span className="text-white/60 uppercase text-xs tracking-wider">{t.design.mode}</span>
        <button onClick={() => api.setRenderMode(ui.renderMode === 'wireframe' ? 'mesh' : 'wireframe')}
          className="bg-hud-panel border border-hud-line rounded px-3 py-1 text-hud-accent uppercase text-xs tracking-wider">
          {ui.renderMode === 'wireframe' ? t.design.wireframe : t.design.mesh}
        </button>
      </label>
      <button onClick={() => api.setLanguage(ui.language === 'he' ? 'en' : 'he')}
        className="ms-auto bg-hud-panel border border-hud-line rounded px-3 py-1 text-hud-accent uppercase text-xs tracking-wider">
        {t.lang.switch}
      </button>
    </div>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add src/components/ui/LeftSidebar.tsx src/components/ui/RightSidebar.tsx src/components/ui/BottomBar.tsx
git commit -m "feat: add left/right sidebars and bottom bar"
```

---

## Task 12: App shell + wire everything together

**Files:**
- Modify: `src/App.tsx`, `src/main.tsx`, `index.html`

- [ ] **Step 1: App layout with RTL and sim tick**

Overwrite `src/App.tsx`:

```tsx
import { Scene } from './components/canvas/Scene';
import { LeftSidebar } from './components/ui/LeftSidebar';
import { RightSidebar } from './components/ui/RightSidebar';
import { BottomBar } from './components/ui/BottomBar';
import { useSimTick } from './sim/useSimTick';
import { useT } from './i18n/useT';

export default function App() {
  useSimTick();
  const { dir, t } = useT();
  return (
    <div dir={dir} className="h-screen w-screen grid grid-rows-[auto_1fr_auto] grid-cols-[280px_1fr_280px] bg-hud-bg text-white">
      <header className="col-span-3 px-4 py-2 border-b border-hud-line text-sm uppercase tracking-widest text-hud-accent">{t.title}</header>
      <LeftSidebar />
      <main className="relative"><Scene /></main>
      <RightSidebar />
      <footer className="col-span-3"><BottomBar /></footer>
    </div>
  );
}
```

- [ ] **Step 2: main.tsx imports css**

Ensure `src/main.tsx` imports `./index.css` (Vite template already does). Leave default StrictMode + `<App/>`.

- [ ] **Step 3: Update index.html title**

Edit `index.html` `<title>` to `F-35 Simulator`.

- [ ] **Step 4: Run dev server**

```bash
npm run dev
```

Expected: open http://localhost:5173, see a dark dashboard with a wireframe F-35 in the center, left/right/bottom panels.

Manual verification checklist (perform all):
- Toggle Gear → wheels retract/extend smoothly
- Toggle Canopy → canopy rotates up
- Toggle Weapons Bay → doors split open
- Hold Afterburner → speed climbs toward 1.6 M, fuel drops fast
- Throttle slider moves speed
- Switch Mesh/Wireframe → material changes
- Change accent color → model recolors
- Change background → scene color changes
- Click language toggle → all labels switch to Hebrew, layout flips RTL
- Fuel hits 0 → engine stops, speed decays
- 60fps steady (check perf monitor / devtools)

- [ ] **Step 5: Commit**

```bash
git add src/App.tsx index.html
git commit -m "feat: assemble app shell with RTL, tick, and layout"
```

---

## Task 13: Run full test suite + final commit

- [ ] **Step 1: Run all tests**

```bash
npx vitest run
```

Expected: all tests pass (rules suite).

- [ ] **Step 2: Typecheck**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Tag MVP**

```bash
git tag slice-1-mvp
```

---

## Out of Scope (future slices)

- Backend (Node/Express + PostgreSQL), specs API, mission logs persistence
- Socket-based projected-range endpoint
- Docker packaging
- End-to-end integration tests
- Hebrew font self-hosting (currently loaded from Google Fonts)
