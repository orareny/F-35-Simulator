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
