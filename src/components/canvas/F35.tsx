import { Fuselage } from './parts/Fuselage';
import { Wings } from './parts/Wings';
import { Tail } from './parts/Tail';
import { Canopy } from './parts/Canopy';
import { Gear } from './parts/Gear';
import { WeaponsBay } from './parts/WeaponsBay';

export function F35() {
  return (
    <group>
      <Fuselage />
      <Wings />
      <Tail />
      <Canopy />
      <Gear />
      <WeaponsBay />
    </group>
  );
}
