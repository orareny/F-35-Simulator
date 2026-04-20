import { useAircraftMaterial } from '../materials';

export function Tail() {
  const mat = useAircraftMaterial();
  return (
    <group position={[-2.8, 0, 0]}>
      <mesh position={[0, 0.8, 0.5]} rotation={[0, 0, -0.2]}>
        <boxGeometry args={[1.2, 1.4, 0.08]} />
        {mat}
      </mesh>
      <mesh position={[0, 0.8, -0.5]} rotation={[0, 0, -0.2]}>
        <boxGeometry args={[1.2, 1.4, 0.08]} />
        {mat}
      </mesh>
      <mesh position={[0, 0, 0.9]} rotation={[0, 0, 0]}>
        <boxGeometry args={[1.3, 0.08, 0.9]} />
        {mat}
      </mesh>
      <mesh position={[0, 0, -0.9]}>
        <boxGeometry args={[1.3, 0.08, 0.9]} />
        {mat}
      </mesh>
    </group>
  );
}
