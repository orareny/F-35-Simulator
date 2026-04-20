import { useSpring, a } from '@react-spring/three';
import { useSim } from '../../../state/store';
import { useAircraftMaterial } from '../materials';

function Strut({ x, z, deployed }: { x: number; z: number; deployed: boolean }) {
  const mat = useAircraftMaterial();
  const { y } = useSpring({ y: deployed ? -0.8 : 0.1, config: { tension: 140, friction: 20 } });
  return (
    <a.group position-x={x} position-z={z} position-y={y as unknown as number}>
      <mesh>
        <cylinderGeometry args={[0.04, 0.04, 0.8, 8]} />
        {mat}
      </mesh>
      <mesh position={[0, -0.45, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.15, 0.06, 8, 16]} />
        {mat}
      </mesh>
    </a.group>
  );
}

export function Gear() {
  const deployed = useSim((s) => s.systems.gearDeployed);
  return (
    <group>
      <Strut x={2.2} z={0} deployed={deployed} />
      <Strut x={-0.5} z={0.8} deployed={deployed} />
      <Strut x={-0.5} z={-0.8} deployed={deployed} />
    </group>
  );
}
