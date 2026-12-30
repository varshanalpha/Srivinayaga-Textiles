import { motion } from 'framer-motion';
import { ArrowRight, Gem, ShieldCheck, Truck } from 'lucide-react';
import { FabricLayerCanvas } from './FabricLayerCanvas';
import { FeatureCard } from './FeatureCard';

interface HeritageSectionProps {
  onKnowMore: () => void;
}

const HERITAGE_SHIMMER: readonly [number, number, number] = [1.0, 0.88, 0.56];

const FEATURES = [
  { id: 'quality', icon: Gem, title: 'Premium Quality' },
  { id: 'shipping', icon: Truck, title: 'Free Shipping Across India' },
  { id: 'payments', icon: ShieldCheck, title: 'Secure Payments' },
];

export function HeritageSection({ onKnowMore }: HeritageSectionProps) {
  return (
    <section
      aria-labelledby="about-heritage-heading"
      className="relative z-10 mx-auto w-full max-w-[1400px] px-5 pt-1 pb-10 sm:px-8 lg:px-10 xl:px-12 xl:pb-8"
    >
      <div className="grid w-full grid-cols-1 items-center gap-8 xl:grid-cols-[minmax(0,1.02fr)_minmax(0,1fr)_auto_minmax(0,0.88fr)] xl:gap-8">
        {/* LEFT: Stationary golden arch & lotus stalks — ONLY inner red Banarasi silk waves gently */}
        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: false, amount: 0.15 }}
          transition={{ duration: 0.68, ease: [0.22, 1, 0.36, 1] }}
          className="flex w-full min-w-0 justify-center"
        >
          <div className="flex w-full max-w-[410px] items-center justify-center xl:max-w-[430px]">
            <FabricLayerCanvas
              imageSrc="/assets/explore/heritage-arch.png"
              maskSrc="/assets/explore/masks/heritage-mask.png"
              alt="Red Banarasi silk saree with gold floral zari framed inside an ornate golden arch with lotus stalks"
              width={1676}
              height={939}
              phaseOffset={0.9}
              speed={1.05}
              waveAngle={-0.62}
              amplitude={0.010}
              foldLightStrength={0.16}
              sheenStrength={0.075}
              shimmerColor={HERITAGE_SHIMMER}
              className="block h-auto max-h-[250px] w-auto max-w-full select-none object-contain drop-shadow-[0_14px_28px_rgba(74,16,16,0.12)]"
            />
          </div>
        </motion.div>

        {/* CENTER: About Our Heritage Copy */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.64, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="min-w-0 text-center xl:text-left"
        >
          {/* Small Gold Lotus + Horizontal Gold Line */}
          <div className="mb-1.5 flex items-center justify-center gap-3 xl:justify-start">
            <svg
              aria-hidden="true"
              viewBox="0 0 64 38"
              fill="none"
              className="h-[22px] w-[38px] shrink-0"
            >
              <path
                d="M32 4C37 11.4 39.2 19.8 32 30.8C24.8 19.8 27 11.4 32 4Z"
                stroke="#d99b24"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <path
                d="M27.8 30.4C20.5 26.6 16.2 20.6 16.2 9.8C22.4 12.6 26.8 17.8 29.2 26"
                stroke="#d99b24"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M36.2 30.4C43.5 26.6 47.8 20.6 47.8 9.8C41.6 12.6 37.2 17.8 34.8 26"
                stroke="#d99b24"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M31.6 31.6C24.2 35.4 12.4 33.2 4.8 22.2C12.4 19.4 21.2 22.2 28.4 29.6"
                stroke="#d99b24"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M32.4 31.6C39.8 35.4 51.6 33.2 59.2 22.2C51.6 19.4 42.8 22.2 35.6 29.6"
                stroke="#d99b24"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span
              aria-hidden="true"
              className="h-[2px] w-24 rounded-full bg-gradient-to-r from-[#d99b24] to-[#e9c675]/60 sm:w-28"
            />
          </div>

          <h2
            id="about-heritage-heading"
            className="font-serif text-[clamp(26px,2.45vw,38px)] font-bold leading-[1.12] tracking-[-0.015em] text-[#4A1010]"
          >
            About Our Heritage
          </h2>

          <p className="mx-auto mt-2.5 max-w-[440px] font-sans text-[14px] leading-[1.55] text-[#2b140d]/88 sm:text-[15px] xl:mx-0">
            Rooted in tradition, woven with love — Sri Vinayaga Textiles brings you the
            timeless beauty of Banarasi craftsmanship, blended with modern elegance.
          </p>

          <motion.button
            type="button"
            onClick={onKnowMore}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            className="group mt-4 inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-[#e3c382] bg-gradient-to-b from-[#a7671a] to-[#7f470c] px-5 py-2.5 text-[14px] font-medium leading-none tracking-[0.015em] text-[#fff6e5] shadow-[0_10px_24px_rgba(110,58,8,0.28),inset_0_1px_0_rgba(255,232,184,0.45)] transition-all duration-300 hover:from-[#b67220] hover:to-[#8e5010] hover:shadow-[0_14px_28px_rgba(110,58,8,0.34)] sm:mt-5"
          >
            <span>Know More</span>
            <ArrowRight
              aria-hidden="true"
              className="h-4 w-4 text-[#fae0a3] transition-transform duration-300 group-hover:translate-x-1"
            />
          </motion.button>
        </motion.div>

        {/* Vertical Golden Divider (desktop 1280px+ only) */}
        <div
          aria-hidden="true"
          className="hidden h-[175px] w-[2px] rounded-full bg-gradient-to-b from-[#e9c87a]/35 via-[#d99b24] to-[#e9c87a]/35 xl:block"
        />

        {/* RIGHT: Three Vertically Stacked Glass Feature Cards */}
        <div className="mx-auto flex w-full min-w-0 max-w-[420px] flex-col gap-3 sm:grid sm:max-w-[760px] sm:grid-cols-3 sm:gap-3.5 xl:mx-0 xl:flex xl:max-w-none xl:flex-col xl:gap-2.5">
          {FEATURES.map((feat, idx) => (
            <FeatureCard
              key={feat.id}
              icon={feat.icon}
              title={feat.title}
              index={idx}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
