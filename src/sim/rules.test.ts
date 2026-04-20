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
