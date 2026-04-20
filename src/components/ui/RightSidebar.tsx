import { useSim } from '../../state/store';
import { useT } from '../../i18n/useT';
import { Toggle } from './Toggle';
import { ActionButton } from './ActionButton';

export function RightSidebar() {
  const { t } = useT();
  const systems = useSim((s) => s.systems);
  const throttle = useSim((s) => s.flightData.throttle);
  const toggleCanopy = useSim((s) => s.toggleCanopy);
  const toggleGear = useSim((s) => s.toggleGear);
  const toggleWeaponsBay = useSim((s) => s.toggleWeaponsBay);
  const toggleEngine = useSim((s) => s.toggleEngine);
  const setAfterburner = useSim((s) => s.setAfterburner);
  const setThrottle = useSim((s) => s.setThrottle);
  const reset = useSim((s) => s.reset);
  return (
    <aside className="flex flex-col gap-2 p-3 bg-hud-bg border-s border-hud-line overflow-y-auto">
      <h2 className="text-xs uppercase tracking-widest text-hud-accent/80 mb-1">Systems</h2>
      <Toggle label={t.systems.canopy} on={systems.canopyOpen} onChange={toggleCanopy} />
      <Toggle label={t.systems.gear} on={systems.gearDeployed} onChange={toggleGear} />
      <Toggle label={t.systems.weapons} on={systems.weaponsBayOpen} onChange={toggleWeaponsBay} />
      <Toggle label={t.systems.engine} on={systems.engineOn} onChange={toggleEngine} />
      <div className="h-px bg-hud-line my-2" />
      <ActionButton tone="warn" onPress={() => setAfterburner(true)} onRelease={() => setAfterburner(false)}>
        {t.controls.afterburner}
      </ActionButton>
      <label className="text-xs uppercase tracking-wider text-white/60 mt-2">{t.controls.throttle}</label>
      <input
        type="range" min={0} max={1} step={0.01}
        value={throttle}
        onChange={(e) => setThrottle(parseFloat(e.target.value))}
        className="accent-hud-accent"
      />
      <ActionButton tone="danger" onPress={reset}>{t.controls.reset}</ActionButton>
    </aside>
  );
}
