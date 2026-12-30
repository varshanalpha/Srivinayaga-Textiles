import { motion } from 'framer-motion';
import { CollectionCard, type CollectionItem } from './CollectionCard';

export const COLLECTIONS: CollectionItem[] = [
  {
    id: 'banarasi-sarees',
    label: 'Banarasi Sarees',
    imageSrc: '/assets/explore/banarasi-saree.png',
    maskSrc: '/assets/explore/masks/banarasi-mask.png',
    width: 1289,
    height: 1220,
    alt: 'Model wearing a pink Banarasi silk saree with gold zari motifs',
    buttonBg: 'rgba(118, 16, 26, 0.80)',
    buttonBorder: 'rgba(255, 226, 178, 0.65)',
    shimmerColor: [1.0, 0.84, 0.72],
    phaseOffset: 0.4,
    waveSpeed: 1.18,
    waveAngle: -0.45,
    waveAmplitude: 0.0095,
    bgPosition: 'center 42%',
  },
  {
    id: 'lehengas',
    label: 'Lehengas',
    imageSrc: '/assets/explore/lehenga-green.png',
    maskSrc: '/assets/explore/masks/lehenga-mask.png',
    width: 1289,
    height: 1220,
    alt: 'Model wearing a deep green traditional lehenga with gold embroidery',
    buttonBg: 'rgba(40, 62, 22, 0.82)',
    buttonBorder: 'rgba(235, 220, 170, 0.65)',
    shimmerColor: [0.98, 0.92, 0.62],
    phaseOffset: 2.1,
    waveSpeed: 1.06,
    waveAngle: -0.22,
    waveAmplitude: 0.009,
    bgPosition: '36% 42%',
  },
  {
    id: 'suit-sets',
    label: 'Suit Sets',
    imageSrc: '/assets/explore/suit-violet.png',
    maskSrc: '/assets/explore/masks/suit-mask.png',
    width: 1281,
    height: 1227,
    alt: 'Model wearing a royal purple embroidered traditional suit set',
    buttonBg: 'rgba(98, 20, 44, 0.82)',
    buttonBorder: 'rgba(250, 224, 188, 0.62)',
    shimmerColor: [1.0, 0.85, 0.78],
    phaseOffset: 3.7,
    waveSpeed: 1.0,
    waveAngle: -0.52,
    waveAmplitude: 0.009,
    bgPosition: '62% 40%',
  },
  {
    id: 'dupattas',
    label: 'Dupattas',
    imageSrc: '/assets/explore/dupatta-golden.png',
    maskSrc: '/assets/explore/masks/dupatta-mask.png',
    width: 1289,
    height: 1220,
    alt: 'Model wearing a cream and gold embroidered traditional outfit and dupatta',
    buttonBg: 'rgba(148, 86, 22, 0.80)',
    buttonBorder: 'rgba(255, 232, 184, 0.68)',
    shimmerColor: [1.0, 0.91, 0.72],
    phaseOffset: 5.3,
    waveSpeed: 0.92,
    waveAngle: -0.52,
    waveAmplitude: 0.0068,
    foldLightStrength: 0.075,
    sheenStrength: 0.022,
    bgPosition: '48% 42%',
  },
];

interface CollectionsSectionProps {
  onSelectCollection: (item: CollectionItem) => void;
}

export function CollectionsSection({ onSelectCollection }: CollectionsSectionProps) {
  return (
    <section
      aria-labelledby="our-collections-heading"
      className="relative z-10 mx-auto w-full max-w-[1400px] px-5 pt-0 pb-6 sm:px-8 lg:-mt-4 lg:px-10 xl:-mt-6 xl:px-12 xl:pb-6"
    >
      {/* Centered Heading with Gold Lotus & Flanking Lines */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.25 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="mb-4 text-center sm:mb-5 xl:mb-5"
      >
        <div className="mb-1 flex justify-center">
          <svg
            aria-hidden="true"
            viewBox="0 0 64 38"
            fill="none"
            className="h-[22px] w-[38px] sm:h-[26px] sm:w-[44px]"
          >
            <defs>
              <linearGradient id="exploreLotusGrad" x1="0" y1="0" x2="0" y2="38" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#eab949" />
                <stop offset="100%" stopColor="#c98515" />
              </linearGradient>
            </defs>
            <path
              d="M32 4C37 11.4 39.2 19.8 32 30.8C24.8 19.8 27 11.4 32 4Z"
              stroke="url(#exploreLotusGrad)"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M27.8 30.4C20.5 26.6 16.2 20.6 16.2 9.8C22.4 12.6 26.8 17.8 29.2 26"
              stroke="url(#exploreLotusGrad)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M36.2 30.4C43.5 26.6 47.8 20.6 47.8 9.8C41.6 12.6 37.2 17.8 34.8 26"
              stroke="url(#exploreLotusGrad)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M31.6 31.6C24.2 35.4 12.4 33.2 4.8 22.2C12.4 19.4 21.2 22.2 28.4 29.6"
              stroke="url(#exploreLotusGrad)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M32.4 31.6C39.8 35.4 51.6 33.2 59.2 22.2C51.6 19.4 42.8 22.2 35.6 29.6"
              stroke="url(#exploreLotusGrad)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <div className="flex items-center justify-center gap-4 sm:gap-7">
          <span
            aria-hidden="true"
            className="hidden h-[2px] w-16 rounded-full bg-gradient-to-r from-transparent via-[#e2a732] to-[#d99b24] sm:block sm:w-28 md:w-44 lg:w-56"
          />
          <h1
            id="our-collections-heading"
            className="font-serif text-[clamp(28px,2.9vw,42px)] font-bold leading-[1.08] tracking-[-0.015em] text-[#4A1010]"
          >
            Our Collections
          </h1>
          <span
            aria-hidden="true"
            className="hidden h-[2px] w-16 rounded-full bg-gradient-to-l from-transparent via-[#e2a732] to-[#d99b24] sm:block sm:w-28 md:w-44 lg:w-56"
          />
        </div>

        <p className="mt-1.5 font-sans text-[14px] font-medium text-[#2d120c]/88 sm:text-[15.5px]">
          Explore our handpicked collections
        </p>
      </motion.div>

      {/* Responsive Grid: 1 col mobile (<640px), 2 col tablet (640px–1279px), 4 col desktop (1280px+) */}
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4 xl:gap-5">
        {COLLECTIONS.map((item, idx) => (
          <CollectionCard
            key={item.id}
            item={item}
            index={idx}
            onSelect={onSelectCollection}
          />
        ))}
      </div>
    </section>
  );
}
