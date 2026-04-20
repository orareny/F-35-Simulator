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
  let cap: number = CONSTANTS.MAX_MACH;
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
