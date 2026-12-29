import { motion } from 'framer-motion';
import { BadgeCheck, LogOut, Sparkles, ArrowLeft } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { CardLotusDivider } from './auth/AuthDecorations';

interface ShopPageProps {
  user: User;
  signingOut: boolean;
  onBackHome: () => void;
  onSignOut: () => void;
}

export function ShopPage({ user, signingOut, onBackHome, onSignOut }: ShopPageProps) {
  const fullName =
    (typeof user.user_metadata?.full_name === 'string' && user.user_metadata.full_name.trim()) ||
    'Valued Patron';

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#1b0a02] text-[#faf5eb]">
      {/* Subtle ambient temple backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center opacity-22"
        style={{ backgroundImage: "url('/assets/temple-background-clean.jpg')" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1] bg-gradient-to-b from-[#170801]/88 via-[#1b0a02]/82 to-[#120601]/95"
      />

      {/* Top Authenticated Header */}
      <header className="relative z-10 flex w-full items-center justify-between border-b border-[#ead098]/20 px-5 py-4 backdrop-blur-md sm:px-10 lg:px-16">
        <button
          type="button"
          onClick={onBackHome}
          aria-label="Return to Sri Vinayaga Textiles showcase"
          className="cursor-pointer"
        >
          <img
            src="/assets/Logo.png"
            alt="Sri Vinayaga Textiles"
            className="h-12 w-auto object-contain sm:h-14"
            draggable={false}
          />
        </button>

        <div className="flex items-center gap-3 sm:gap-5">
          <div className="hidden items-center gap-2 rounded-full border border-[#ead098]/30 bg-[#2a1205]/70 px-3.5 py-1.5 text-xs text-[#f4e9d6] sm:flex">
            <BadgeCheck className="h-4 w-4 text-[#f0ca72]" />
            <span className="max-w-[200px] truncate">{user.email}</span>
          </div>

          <button
            type="button"
            onClick={onBackHome}
            className="cta-glow inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] border border-[#ead098]/60 px-3.5 py-2 text-[13px] font-medium text-[#faf5eb]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Showcase</span>
          </button>

          <button
            type="button"
            disabled={signingOut}
            onClick={onSignOut}
            className="signup-glow inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] bg-[var(--color-gold-champagne)] px-4 py-2 text-[13px] font-medium text-[var(--color-btn-ink)] disabled:opacity-65"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{signingOut ? 'Signing out…' : 'Sign Out'}</span>
          </button>
        </div>
      </header>

      {/* Main Authenticated Shopping Space */}
      <main className="relative z-10 mx-auto max-w-5xl px-5 py-14 sm:px-10 lg:py-20">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-[24px] border border-[#e6c67c]/45 bg-gradient-to-b from-[#fcf6ec] to-[#f8efe0] p-8 text-center text-[#240a05] shadow-[0_28px_80px_rgba(0,0,0,0.55)] sm:p-12"
        >
          <CardLotusDivider className="mb-3" />

          <div className="mx-auto inline-flex items-center gap-1.5 rounded-full border border-[#c8963e]/40 bg-[#f5e7cb] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#5b0711]">
            <BadgeCheck className="h-3.5 w-3.5 text-[#5b0711]" />
            <span>Verified Member Boutique</span>
          </div>

          <h1 className="mt-4 font-serif text-[clamp(30px,3.8vw,48px)] font-semibold leading-tight text-[#240a05]">
            Welcome, <span className="italic">{fullName}</span>
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-[15px] leading-relaxed text-[#462d22]">
            Your email ({user.email}) is verified and your private Sri Vinayaga Textiles shopping session is active.
          </p>

          <div className="mt-10 grid gap-4 text-left sm:grid-cols-3">
            {[
              {
                title: 'Kanjivaram Silks',
                desc: 'Pure mulberry silk weaves with temple zari borders.',
              },
              {
                title: 'Banarasi Brocades',
                desc: 'Heirloom floral motifs crafted by master weavers.',
              },
              {
                title: 'Bridal Editions',
                desc: 'Curated trousseau sarees reserved for verified patrons.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-[#e0cfa9] bg-[#fcf8f1] p-5 transition-shadow hover:shadow-[0_10px_28px_rgba(91,7,17,0.08)]"
              >
                <Sparkles className="h-4 w-4 text-[#c8963e]" />
                <h2 className="mt-3 font-serif text-xl font-semibold text-[#240a05]">
                  {item.title}
                </h2>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#4e382e]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          <p className="mt-8 text-xs text-[#6d5344]">
            Live catalogue, cart, and order tables can now be connected directly to your Supabase database.
          </p>
        </motion.div>
      </main>
    </div>
  );
}
