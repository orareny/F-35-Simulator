import { Scene } from './components/canvas/Scene';
import { LeftSidebar } from './components/ui/LeftSidebar';
import { RightSidebar } from './components/ui/RightSidebar';
import { BottomBar } from './components/ui/BottomBar';
import { useSimTick } from './sim/useSimTick';
import { useT } from './i18n/useT';

export default function App() {
  useSimTick();
  const { dir, t } = useT();
  return (
    <div dir={dir} className="h-screen w-screen grid grid-rows-[auto_1fr_auto] grid-cols-[280px_1fr_280px] bg-hud-bg text-white">
      <header className="col-span-3 px-4 py-2 border-b border-hud-line text-sm uppercase tracking-widest text-hud-accent">{t.title}</header>
      <LeftSidebar />
      <main className="relative"><Scene /></main>
      <RightSidebar />
      <footer className="col-span-3"><BottomBar /></footer>
    </div>
  );
}
