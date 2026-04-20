export type Language = 'he' | 'en';
export type RenderMode = 'wireframe' | 'mesh';
export type Background = 'hangar' | 'sky' | 'void';

export type FlightData = {
  speedMach: number;
  altitudeFt: number;
  fuelLevel: number;
  afterburnerActive: boolean;
  throttle: number;
};

export type Systems = {
  canopyOpen: boolean;
  gearDeployed: boolean;
  weaponsBayOpen: boolean;
  engineOn: boolean;
};

export type Telemetry = {
  ramCoverage: number;
  sensorFusion: number;
  projectedRangeNm: number;
};

export type UiState = {
  language: Language;
  renderMode: RenderMode;
  accentColor: string;
  background: Background;
};

export type GlobalSimulatorState = {
  flightData: FlightData;
  systems: Systems;
  telemetry: Telemetry;
  ui: UiState;
};
