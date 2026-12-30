import { motion } from 'framer-motion';
import type { User } from '@supabase/supabase-js';
import { Navbar, type NavKey } from '../Navbar';
import { DecorativeBackground } from './DecorativeBackground';
import { ContactArtwork } from './ContactArtwork';
import { ContactForm } from './ContactForm';
import { ContactInfo } from './ContactInfo';
import { HangingBell } from './HangingBell';

interface ContactSectionProps {
  user: User | null;
  profileName: string;
  authReady: boolean;
  signingOut: boolean;
  onSelectNav: (nav: NavKey) => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onSignOut: () => void;
}

export function ContactSection({
  user,
  profileName,
  authReady,
  signingOut,
  onSelectNav,
  onOpenAuth,
  onSignOut,
}: ContactSectionProps) {
  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-clip bg-[#FFF7EC] text-[#38231C]">
      <DecorativeBackground />

      {/* Two independent animated golden temple bells hanging from top-right (strictly below Navbar z-30) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[15] overflow-hidden"
      >
        {/* Bell 1 — left-inner, slightly higher, -5° to +5° pendulum swing (chain anchored cleanly left of Login) */}
        <div className="absolute -top-1 right-[20%] translate-x-1/2 sm:right-[21%] lg:right-[20%]">
          <HangingBell
            angle={5}
            duration={3.6}
            delay={0}
            className="h-[104px] opacity-85 sm:h-[148px] sm:opacity-95 lg:h-[205px] lg:opacity-100 xl:h-[235px]"
          />
        </div>

        {/* Bell 2 — right-outer, slightly lower & larger, -7° to +7° pendulum swing (matches reference composition) */}
        <div className="absolute -top-1 right-[6.7%] translate-x-1/2">
          <HangingBell
            angle={7}
            duration={4.35}
            delay={0.7}
            className="h-[128px] opacity-85 sm:h-[182px] sm:opacity-95 lg:h-[252px] lg:opacity-100 xl:h-[288px]"
          />
        </div>
      </div>

      {/* Shared transparent light Navbar */}
      <div className="relative z-30 w-full shrink-0">
        <Navbar
          variant="light"
          activeNav="contact"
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

      {/* Main Content — leaves bottom clearance for the decorative elephant vine border */}
      <main className="relative z-10 mx-auto flex w-full max-w-[1380px] flex-1 flex-col justify-start px-5 pt-0 pb-16 sm:px-8 lg:-mt-4 lg:px-12 lg:pb-14 xl:-mt-6">
        {/* Centered Heading with Golden Lotus & Divider Lines */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
          className="mb-6 text-center lg:mb-7"
        >
          <div aria-hidden="true" className="mb-1 flex items-center justify-center gap-4 sm:gap-6">
            <span className="h-[1.5px] w-16 rounded-full bg-gradient-to-r from-transparent via-[#e2b65a] to-[#C58A22] sm:w-28 md:w-36" />
            <svg viewBox="0 0 64 38" fill="none" className="h-[24px] w-[40px] shrink-0 sm:h-[28px] sm:w-[46px]">
              <path
                d="M32 4C37 11.4 39.2 19.8 32 30.8C24.8 19.8 27 11.4 32 4Z"
                stroke="#C58A22"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <path
                d="M27.8 30.4C20.5 26.6 16.2 20.6 16.2 9.8C22.4 12.6 26.8 17.8 29.2 26"
                stroke="#C58A22"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M36.2 30.4C43.5 26.6 47.8 20.6 47.8 9.8C41.6 12.6 37.2 17.8 34.8 26"
                stroke="#C58A22"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M31.6 31.6C24.2 35.4 12.4 33.2 4.8 22.2C12.4 19.4 21.2 22.2 28.4 29.6"
                stroke="#C58A22"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M32.4 31.6C39.8 35.4 51.6 33.2 59.2 22.2C51.6 19.4 42.8 22.2 35.6 29.6"
                stroke="#C58A22"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="h-[1.5px] w-16 rounded-full bg-gradient-to-l from-transparent via-[#e2b65a] to-[#C58A22] sm:w-28 md:w-36" />
          </div>

          <h1 className="font-serif text-[clamp(30px,3.2vw,46px)] font-bold leading-[1.1] tracking-[-0.015em] text-[#641C25]">
            Get in Touch
          </h1>
          <p className="mx-auto mt-1.5 max-w-[560px] font-sans text-[14px] leading-[1.5] text-[#38231C]/90 sm:text-[15.5px]">
            We’d love to hear from you. Reach out for enquiries, orders, customization or store details.
          </p>
        </motion.div>

        {/* Three-Column Layout: Saree Arch | Contact Form Card | Divider | Business Info & Quote */}
        <div className="grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.2fr)_auto_minmax(0,0.9fr)] lg:gap-7 xl:gap-9">
          <ContactArtwork />
          <ContactForm />
          <div
            aria-hidden="true"
            className="hidden h-[360px] w-[1.5px] rounded-full bg-gradient-to-b from-[#E6B85C]/25 via-[#C58A22]/85 to-[#E6B85C]/25 lg:block"
          />
          <ContactInfo />
        </div>
      </main>
    </div>
  );
}
