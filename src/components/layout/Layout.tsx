import type { ReactNode } from 'react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { SeasonBanner } from './SeasonBanner';
import { Embers } from '../atmosphere/Embers';
import { CursorLight } from '../atmosphere/CursorLight';
import { SearchPanel } from '../encyclopedia/SearchPanel';
import { useSmoothScroll } from '../../hooks/useSmoothScroll';

import { usePortal } from '../../hooks/usePortal';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  useSmoothScroll();
  const { portalUnlocked } = usePortal();

  return (
    <div className="film-grain vignette relative min-h-screen bg-[#08060f] text-[#efe6d2] selection:bg-[#3b1670] selection:text-[#efe6d2]">
      {portalUnlocked && <SeasonBanner />}
      <Navbar />
      <Embers />
      <CursorLight />
      {portalUnlocked && <SearchPanel />}
      <main className="relative z-10">{children}</main>
      <Footer />
    </div>
  );
}
