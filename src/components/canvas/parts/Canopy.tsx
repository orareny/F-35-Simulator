import { useSpring, a } from '@react-spring/three';
import { useSim } from '../../../state/store';
import { useAircraftMaterial } from '../materials';

export function Canopy() {
  const open = useSim((s) => s.systems.canopyOpen);
  const { rot } = useSpring({ rot: open ? -0.9 : 0, config: { mass: 1, tension: 120, friction: 18 } });
  const mat = useAircraftMaterial();
  return (
    <a.group position={[1.6, 0.55, 0]} rotation-z={rot as unknown as number}>
      <mesh position={[-0.5, 0.1, 0]} scale={[1.2, 0.4, 0.7]}>
        <sphereGeometry args={[0.6, 20, 16]} />
        {mat}
      </mesh>
    </a.group>
  );
}
