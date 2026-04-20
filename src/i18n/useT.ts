import { useSim } from '../state/store';
import { en } from './en';
import { he } from './he';

export function useT() {
  const lang = useSim((s) => s.ui.language);
  const dict = lang === 'he' ? he : en;
  return { t: dict, lang, dir: lang === 'he' ? ('rtl' as const) : ('ltr' as const) };
}
