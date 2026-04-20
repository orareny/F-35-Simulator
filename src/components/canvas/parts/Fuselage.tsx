import { useAircraftMaterial } from '../materials';

export function Fuselage() {
  const mat = useAircraftMaterial();
  return (
    <group>
      <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.6, 0.4, 6, 16]} />
        {mat}
      </mesh>
      <mesh position={[3.5, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.4, 2, 16]} />
        {mat}
      </mesh>
      <mesh position={[-3.5, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <coneGeometry args={[0.6, 1.2, 16]} />
        {mat}
      </mesh>
    </group>
  );
}
