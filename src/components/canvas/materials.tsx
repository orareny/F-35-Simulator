import { useSim } from '../../state/store';

export function useAircraftMaterial() {
  const mode = useSim((s) => s.ui.renderMode);
  const color = useSim((s) => s.ui.accentColor);
  if (mode === 'wireframe') {
    return <meshBasicMaterial wireframe color={color} />;
  }
  return <meshStandardMaterial color={color} metalness={0.6} roughness={0.35} />;
}
