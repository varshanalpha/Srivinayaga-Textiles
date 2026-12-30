import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { FloralCorner } from '../auth/AuthDecorations';
import { CollectionsSection } from './CollectionsSection';
import { HeritageSection } from './HeritageSection';
import type { CollectionItem } from './CollectionCard';

interface ExplorePageProps {
  onSelectCollection: (item: CollectionItem) => void;
  onKnowMore: () => void;
}

export function ExplorePage({ onSelectCollection, onKnowMore }: ExplorePageProps) {
  const sectionRef = useRef<HTMLDivElement>(null);

  // Smooth continuous scroll-driven arrival so every element glides in together as the page scrolls
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'start 0.08'],
  });

  const contentY = useTransform(scrollYProgress, [0, 1], [68, 0]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.35, 1], [0.25, 0.85, 1]);

  return (
    <div
      ref={sectionRef}
      id="explore"
      className="relative z-20 flex min-h-screen w-full flex-col overflow-x-clip bg-[#FFF5E9] text-[#4A1010]"
    >
      {/* Subtle champagne-gold hairline transition seam between dark temple hero and warm ivory collections */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[2px] bg-gradient-to-r from-[#d99b24]/25 via-[#f2ca66]/85 to-[#d99b24]/25"
      />

      {/* Delicate Champagne-Gold Mandala Floral Corner Ornaments anchored strictly inside page bounds */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <FloralCorner
          position="top-right"
          className="!left-0 !right-auto -scale-x-100 opacity-55"
        />
        <FloralCorner position="top-right" className="opacity-55" />
        <FloralCorner position="bottom-left" className="opacity-55" />
        <FloralCorner position="bottom-right" className="opacity-55" />
      </div>

      {/* Subtle warm cream paper texture glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,249,239,0.95),rgba(255,245,233,0.4)_60%,rgba(235,210,175,0.22)_100%)]"
      />

      {/* Main Content — cushioned safely below the single persistent fixed Navbar, glides smoothly with scroll */}
      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative z-10 flex w-full flex-1 flex-col justify-start pt-[96px] sm:pt-[108px] lg:pt-[118px]"
      >
        <CollectionsSection onSelectCollection={onSelectCollection} />
        <HeritageSection onKnowMore={onKnowMore} />
      </motion.div>
    </div>
  );
}
