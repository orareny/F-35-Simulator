import { useMemo } from 'react';
import * as THREE from 'three';
import { useAircraftMaterial } from '../materials';

function wingShape() {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(3, -1.2);
  s.lineTo(3.4, -1.6);
  s.lineTo(0.8, -1.6);
  s.lineTo(0, 0);
  return s;
}

export function Wings() {
  const mat = useAircraftMaterial();
  const geom = useMemo(() => new THREE.ExtrudeGeometry(wingShape(), { depth: 0.1, bevelEnabled: false }), []);
  return (
    <group position={[0, 0, 0]}>
      <mesh geometry={geom} position={[0, 0, 0.05]}>{mat}</mesh>
      <mesh geometry={geom} position={[0, 0, -0.15]} scale={[1, -1, 1]}>{mat}</mesh>
    </group>
  );
}
