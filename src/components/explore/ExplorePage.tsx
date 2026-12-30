import type { User } from '@supabase/supabase-js';
import { Navbar, type NavKey } from '../Navbar';
import { FloralCorner } from '../auth/AuthDecorations';
import { CollectionsSection } from './CollectionsSection';
import { HeritageSection } from './HeritageSection';
import type { CollectionItem } from './CollectionCard';

interface ExplorePageProps {
  user: User | null;
  profileName: string;
  authReady: boolean;
  signingOut: boolean;
  onSelectNav: (nav: NavKey) => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onSignOut: () => void;
  onSelectCollection: (item: CollectionItem) => void;
  onKnowMore: () => void;
}

export function ExplorePage({
  user,
  profileName,
  authReady,
  signingOut,
  onSelectNav,
  onOpenAuth,
  onSignOut,
  onSelectCollection,
  onKnowMore,
}: ExplorePageProps) {
  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-clip bg-[#FFF5E9] text-[#4A1010]">
      {/* Delicate Champagne-Gold Mandala Floral Corner Ornaments anchored strictly inside page bounds */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        {/* Top-left corner */}
        <FloralCorner
          position="top-right"
          className="!left-0 !right-auto -scale-x-100 opacity-55"
        />
        {/* Top-right corner */}
        <FloralCorner position="top-right" className="opacity-55" />
        {/* Bottom-left corner */}
        <FloralCorner position="bottom-left" className="opacity-55" />
        {/* Bottom-right corner */}
        <FloralCorner position="bottom-right" className="opacity-55" />
      </div>

      {/* Subtle warm cream paper texture glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,249,239,0.95),rgba(255,245,233,0.4)_60%,rgba(235,210,175,0.22)_100%)]"
      />

      {/* Transparent Navigation Bar (reuses existing Navbar with light ivory variant) */}
      <div className="relative z-30 w-full shrink-0">
        <Navbar
          variant="light"
          activeNav="explore"
          onSelectNav={onSelectNav}
          onOpenAuth={onOpenAuth}
          user={user}
          profileName={profileName}
          authReady={authReady}
          signingOut={signingOut}
          onSignOut={onSignOut}
          onExploreCollection={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        />
      </div>

      {/* Main Content — grouped tightly beneath navbar without excess bottom spacing */}
      <main className="relative z-10 flex w-full flex-1 flex-col justify-start">
        <CollectionsSection onSelectCollection={onSelectCollection} />
        <HeritageSection onKnowMore={onKnowMore} />
      </main>
    </div>
  );
}
