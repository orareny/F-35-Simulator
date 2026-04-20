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
  reset: () => set(initial),
}));
