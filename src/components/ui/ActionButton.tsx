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
