export const en = {
  title: 'F-35 Lightning II — System Explorer',
  stats: {
    length: 'Length',
    height: 'Height',
    wingspan: 'Wingspan',
    maxSpeed: 'Max Speed',
    range: 'Range',
    weight: 'Weight',
    altitude: 'Altitude',
    fuel: 'Fuel',
    speed: 'Speed',
    ramCoverage: 'RAM Coverage',
    sensorFusion: 'Sensor Fusion',
  },
  systems: { canopy: 'Canopy', gear: 'Landing Gear', weapons: 'Weapons Bay', engine: 'Engine' },
  controls: { afterburner: 'Afterburner', throttle: 'Throttle', reset: 'Reset' },
  design: { color: 'Accent', background: 'Background', mode: 'Render Mode', wireframe: 'Wireframe', mesh: 'Mesh', hangar: 'Hangar', sky: 'Sky', void: 'Void' },
  lang: { switch: 'עברית' },
} as const;
type Widen<T> = T extends string ? string : { -readonly [K in keyof T]: Widen<T[K]> };
export type Dict = Widen<typeof en>;
