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
