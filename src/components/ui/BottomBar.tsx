import { useSim } from '../../state/store';
import { useT } from '../../i18n/useT';
import type { Background } from '../../shared/types';

export function BottomBar() {
  const { t } = useT();
  const ui = useSim((s) => s.ui);
  const setAccentColor = useSim((s) => s.setAccentColor);
  const setBackground = useSim((s) => s.setBackground);
  const setRenderMode = useSim((s) => s.setRenderMode);
  const setLanguage = useSim((s) => s.setLanguage);
  return (
    <div className="flex items-center gap-4 px-4 py-2 bg-hud-bg border-t border-hud-line text-sm">
      <label className="flex items-center gap-2">
        <span className="text-white/60 uppercase text-xs tracking-wider">{t.design.color}</span>
        <input type="color" value={ui.accentColor} onChange={(e) => setAccentColor(e.target.value)} className="h-6 w-8 bg-transparent border border-hud-line rounded" />
      </label>
      <label className="flex items-center gap-2">
        <span className="text-white/60 uppercase text-xs tracking-wider">{t.design.background}</span>
        <select
          value={ui.background}
          onChange={(e) => setBackground(e.target.value as Background)}
          className="bg-hud-panel border border-hud-line rounded px-2 py-1"
        >
          <option value="void">{t.design.void}</option>
          <option value="hangar">{t.design.hangar}</option>
          <option value="sky">{t.design.sky}</option>
        </select>
      </label>
      <label className="flex items-center gap-2">
        <span className="text-white/60 uppercase text-xs tracking-wider">{t.design.mode}</span>
        <button
          onClick={() => setRenderMode(ui.renderMode === 'wireframe' ? 'mesh' : 'wireframe')}
          className="bg-hud-panel border border-hud-line rounded px-3 py-1 text-hud-accent uppercase text-xs tracking-wider"
        >
          {ui.renderMode === 'wireframe' ? t.design.wireframe : t.design.mesh}
        </button>
      </label>
      <button
        onClick={() => setLanguage(ui.language === 'he' ? 'en' : 'he')}
        className="ms-auto bg-hud-panel border border-hud-line rounded px-3 py-1 text-hud-accent uppercase text-xs tracking-wider"
      >
        {t.lang.switch}
      </button>
    </div>
  );
}
