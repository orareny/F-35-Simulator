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
