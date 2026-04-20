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
