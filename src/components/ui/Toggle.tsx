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
