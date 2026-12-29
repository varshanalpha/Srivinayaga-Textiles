import { useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { HeroSection } from './components/HeroSection';
import { type NavKey } from './components/Navbar';
import { PreviewModal, type ModalState } from './components/PreviewModal';

export function App() {
  const [activeNav, setActiveNav] = useState<NavKey>('home');
  const [modal, setModal] = useState<ModalState>(null);

  const handleSelectNav = (nav: NavKey) => {
    setActiveNav(nav);
    if (nav === 'about' || nav === 'contact') {
      setModal({ type: nav });
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative min-h-screen w-full overflow-x-hidden bg-[var(--color-obsidian)]">
        <HeroSection
          activeNav={activeNav}
          onSelectNav={handleSelectNav}
          onOpenAuth={(mode) => setModal({ type: mode })}
          onExploreClick={() => setModal({ type: 'explore' })}
        />
        <PreviewModal modal={modal} onClose={() => setModal(null)} />
      </main>
    </MotionConfig>
  );
}

export default App;
