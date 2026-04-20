import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid } from '@react-three/drei';
import { useSim } from '../../state/store';
import { F35 } from './F35';

function Backdrop() {
  const bg = useSim((s) => s.ui.background);
  if (bg === 'void') return <color attach="background" args={['#0a0e13']} />;
  if (bg === 'sky') return <color attach="background" args={['#5aa6d1']} />;
  return <color attach="background" args={['#1a1f2a']} />;
}

export function Scene() {
  return (
    <Canvas camera={{ position: [6, 4, 6], fov: 45 }} dpr={[1, 2]} gl={{ antialias: true }}>
      <Backdrop />
      <ambientLight intensity={0.6} />
      <directionalLight position={[8, 10, 5]} intensity={0.8} />
      <Grid args={[20, 20]} position={[0, -1.5, 0]} cellColor="#1e2a3a" sectionColor="#2a3a50" fadeDistance={30} />
      <F35 />
      <OrbitControls enablePan={false} />
    </Canvas>
  );
}
