import { motion, useReducedMotion } from 'framer-motion';
import { CalendarDays, Gem, Layers, Leaf, MapPin, Users } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { Navbar, type NavKey } from '../Navbar';
import { AnimatedStat } from './AnimatedStat';

interface AboutPageProps {
  user: User | null;
  profileName: string;
  authReady: boolean;
  signingOut: boolean;
  onSelectNav: (nav: NavKey) => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onSignOut: () => void;
}

/** Gold outline traditional handloom SVG matching the reference's Craftsmanship icon */
function HandloomIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 44 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Top & bottom loom beam bars */}
      <rect x="3" y="4" width="38" height="4" rx="1.2" stroke="#C58A24" strokeWidth="1.9" />
      <rect x="3" y="28" width="38" height="4" rx="1.2" stroke="#C58A24" strokeWidth="1.9" />
      {/* Vertical wooden side frames */}
      <path d="M8 8V28M36 8V28" stroke="#C58A24" strokeWidth="1.9" strokeLinecap="round" />
      {/* Warp threads */}
      <path
        d="M14 8V28M19 8V28M24 8V28M29 8V28"
        stroke="#C58A24"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.9"
      />
      {/* Shuttle & crossbar */}
      <path d="M11 19.5C16 17.5 28 17.5 33 19.5" stroke="#C58A24" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="22" cy="18" r="1.6" fill="#C58A24" />
    </svg>
  );
}

/** Centered small gold lotus ornament with flanking hairline rules */
function AboutLotusHeader() {
  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="flex items-center justify-center gap-4 sm:gap-6"
    >
      <span className="h-[1.5px] w-16 rounded-full bg-gradient-to-r from-transparent via-[#E6B85C] to-[#C58A24] sm:w-28 md:w-40" />
      <svg
        viewBox="0 0 64 38"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-[26px] w-[44px] shrink-0 sm:h-[30px] sm:w-[50px]"
      >
        <path
          d="M32 4C37 11.4 39.2 19.8 32 30.8C24.8 19.8 27 11.4 32 4Z"
          stroke="#C58A24"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M27.8 30.4C20.5 26.6 16.2 20.6 16.2 9.8C22.4 12.6 26.8 17.8 29.2 26"
          stroke="#C58A24"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M36.2 30.4C43.5 26.6 47.8 20.6 47.8 9.8C41.6 12.6 37.2 17.8 34.8 26"
          stroke="#C58A24"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M31.6 31.6C24.2 35.4 12.4 33.2 4.8 22.2C12.4 19.4 21.2 22.2 28.4 29.6"
          stroke="#C58A24"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M32.4 31.6C39.8 35.4 51.6 33.2 59.2 22.2C51.6 19.4 42.8 22.2 35.6 29.6"
          stroke="#C58A24"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="h-[1.5px] w-16 rounded-full bg-gradient-to-l from-transparent via-[#E6B85C] to-[#C58A24] sm:w-28 md:w-40" />
    </motion.div>
  );
}

const HEADING_LINES = ['The Legacy of', 'Sri Vinayaga', 'Textiles'];

export function AboutPage({
  user,
  profileName,
  authReady,
  signingOut,
  onSelectNav,
  onOpenAuth,
  onSignOut,
}: AboutPageProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-clip bg-[#FFF7EB] text-[#33221C]">
      {/* Full-bleed supplied warm ivory background with 4 golden floral corners & bottom-right Madurai temple gopuram */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-cover bg-bottom bg-no-repeat"
        style={{ backgroundImage: "url('/assets/about/about-bg.png')" }}
      />
      {/* Whisper-subtle cream scrim only on mobile so text stays ultra-crisp over the temple corner */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-[#FFF7EB]/45 lg:bg-transparent"
      />

      {/* Shared transparent light Navbar matching Explore page */}
      <div className="relative z-30 w-full shrink-0">
        <Navbar
          variant="light"
          activeNav="about"
          onSelectNav={onSelectNav}
          onOpenAuth={onOpenAuth}
          user={user}
          profileName={profileName}
          authReady={authReady}
          signingOut={signingOut}
          onSignOut={onSignOut}
          onExploreCollection={() => onSelectNav('explore')}
        />
      </div>

      {/* Main Content Container */}
      <main className="relative z-10 mx-auto flex w-full max-w-[1360px] flex-1 flex-col justify-between px-5 pt-0 pb-6 sm:px-8 lg:-mt-4 lg:px-12 lg:pb-8 xl:-mt-6">
        {/* Top Decorative Lotus Header */}
        <div className="mb-3 lg:mb-2">
          <AboutLotusHeader />
        </div>

        {/* Three-Column Hero Row: Weaving Arch | Brand Story | Official Ganesha Logo + Brand Values */}
        <div className="grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.45fr)] lg:gap-10 xl:gap-14">
          {/* LEFT COLUMN: Traditional Handloom Weaving Illustration + Overlapping Folded Saree Inset */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="flex justify-center"
          >
            <img
              src="/assets/about/weaving-arch.png"
              alt="Artisan hands weaving a magenta-red Banarasi silk saree with gold zari on a traditional loom, with a folded silk saree inset"
              className="block h-auto max-h-[430px] w-auto max-w-full select-none object-contain drop-shadow-[0_18px_36px_rgba(84,21,28,0.16)] sm:max-h-[470px] lg:max-h-[500px]"
              draggable={false}
            />
          </motion.div>

          {/* CENTER + RIGHT BLOCK: Story & Official Logo + Brand Values Underneath */}
          <div className="flex min-w-0 flex-col">
            <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-[minmax(0,1.18fr)_auto_minmax(0,0.92fr)] md:gap-7 xl:gap-9">
              {/* CENTER COLUMN: Brand Story */}
              <div className="min-w-0 text-center md:text-left">
                <h1 className="font-serif text-[clamp(34px,3.6vw,54px)] font-bold leading-[1.12] tracking-[-0.02em] text-[#54151C]">
                  {HEADING_LINES.map((line, i) => (
                    <span key={line} className="block overflow-hidden pb-[0.14em] -mb-[0.12em]">
                      <motion.span
                        className="inline-block"
                        initial={{ opacity: 0, y: '90%' }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.72,
                          delay: 0.14 + i * 0.09,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      >
                        {line}
                      </motion.span>
                    </span>
                  ))}
                </h1>

                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.75, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="mx-auto mt-4 max-w-[430px] space-y-2.5 font-sans text-[14.5px] leading-[1.58] text-[#33221C] sm:text-[15.5px] md:mx-0"
                >
                  <p>
                    For generations, Sri Vinayaga Textiles has been a trusted name in authentic
                    Indian sarees, blending rich tradition, exquisite craftsmanship and timeless
                    elegance.
                  </p>
                  <p>
                    Rooted in Madurai, we bring you handpicked collections that celebrate our
                    heritage with a touch of modern grace.
                  </p>
                </motion.div>
              </div>

              {/* Subtle Vertical Gold Divider */}
              <div
                aria-hidden="true"
                className="hidden h-[230px] w-[1.5px] rounded-full bg-gradient-to-b from-[#E6B85C]/25 via-[#C58A24] to-[#E6B85C]/25 md:block"
              />

              {/* RIGHT COLUMN: Lord Ganesha Emblem with gentle floating animation */}
              <motion.div
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.85, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="flex justify-center"
              >
                <motion.img
                  src="/assets/about/ganesha-emblem.png"
                  alt="Sri Vinayaga Textiles — Lord Ganesha Emblem"
                  className="block h-[220px] w-auto max-w-full select-none object-contain drop-shadow-[0_12px_26px_rgba(84,21,28,0.12)] will-change-transform sm:h-[250px] lg:h-[280px]"
                  draggable={false}
                  animate={prefersReducedMotion ? undefined : { y: [0, -10, 0] }}
                  transition={
                    prefersReducedMotion
                      ? undefined
                      : {
                          duration: 4.2,
                          repeat: Infinity,
                          repeatType: 'loop',
                          ease: 'easeInOut',
                        }
                  }
                />
              </motion.div>
            </div>

            {/* BRAND VALUES ROW (aligned directly beneath Story & Logo) */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="mt-8 grid grid-cols-1 items-center gap-6 sm:grid-cols-[1fr_auto_1fr_auto_1fr] sm:gap-3 lg:mt-9"
            >
              <div className="flex flex-col items-center text-center">
                <HandloomIcon className="h-9 w-11" />
                <p className="mt-2 font-sans text-[14px] font-semibold leading-snug text-[#33221C] sm:text-[14.5px]">
                  Traditional
                  <br />
                  Craftsmanship
                </p>
              </div>

              <span
                aria-hidden="true"
                className="hidden h-14 w-[1.5px] bg-gradient-to-b from-[#E6B85C]/30 via-[#C58A24] to-[#E6B85C]/30 sm:block"
              />

              <div className="flex flex-col items-center text-center">
                <Gem className="h-8 w-8 text-[#C58A24]" strokeWidth={1.65} aria-hidden="true" />
                <p className="mt-2 font-sans text-[14px] font-semibold leading-snug text-[#33221C] sm:text-[14.5px]">
                  Premium
                  <br />
                  Fabrics
                </p>
              </div>

              <span
                aria-hidden="true"
                className="hidden h-14 w-[1.5px] bg-gradient-to-b from-[#E6B85C]/30 via-[#C58A24] to-[#E6B85C]/30 sm:block"
              />

              <div className="flex flex-col items-center text-center">
                <Leaf className="h-8 w-8 text-[#C58A24]" strokeWidth={1.65} aria-hidden="true" />
                <p className="mt-2 font-sans text-[14px] font-semibold leading-snug text-[#33221C] sm:text-[14.5px]">
                  Ethical &amp;
                  <br />
                  Sustainable
                </p>
              </div>
            </motion.div>

            {/* Thin Horizontal Gold Divider beneath Brand Values */}
            <div
              aria-hidden="true"
              className="mt-7 h-[1.5px] w-full rounded-full bg-gradient-to-r from-[#E6B85C]/30 via-[#C58A24]/85 to-[#E6B85C]/30 lg:mt-8"
            />
          </div>
        </div>

        {/* Full-Width Bottom Statistics Row (leaves bottom-right clear for Madurai Temple gopuram!) */}
        <section
          aria-label="Sri Vinayaga Textiles Milestones"
          className="mt-8 w-full lg:mt-7 lg:pr-[16%]"
        >
          <div className="grid grid-cols-2 items-center gap-y-6 sm:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] sm:gap-y-0">
            <AnimatedStat
              icon={CalendarDays}
              value="10+"
              countTo={10}
              suffix="+"
              label="Years of Experience"
              index={0}
            />
            <span
              aria-hidden="true"
              className="hidden h-16 w-[1.5px] bg-gradient-to-b from-[#E6B85C]/25 via-[#C58A24] to-[#E6B85C]/25 sm:block"
            />
            <AnimatedStat
              icon={Users}
              value="10K+"
              countTo={10}
              suffix="K+"
              label="Happy Customers"
              index={1}
            />
            <span
              aria-hidden="true"
              className="hidden h-16 w-[1.5px] bg-gradient-to-b from-[#E6B85C]/25 via-[#C58A24] to-[#E6B85C]/25 sm:block"
            />
            <AnimatedStat
              icon={Layers}
              value="500+"
              countTo={500}
              suffix="+"
              label="Exclusive Designs"
              index={2}
            />
            <span
              aria-hidden="true"
              className="hidden h-16 w-[1.5px] bg-gradient-to-b from-[#E6B85C]/25 via-[#C58A24] to-[#E6B85C]/25 sm:block"
            />
            <AnimatedStat
              icon={MapPin}
              value="Madurai"
              label="Our Home"
              index={3}
            />
          </div>
        </section>
      </main>
    </div>
  );
}
