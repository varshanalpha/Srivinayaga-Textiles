import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { LotusOrnament } from './LotusOrnament';
import { SwingingDiyas } from './SwingingDiyas';
import { SilkSareeCanvas } from './SilkSareeCanvas';

interface HeroSectionProps {
  onExploreClick: () => void;
}

const lineOneWords = ['Drape', 'the'];
const lineTwoWords = ['Timeless', 'Elegance'];

export function HeroSection({ onExploreClick }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  // Smooth scroll-linked parallax as the Home page glides beneath the static Navbar into Explore
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '10%']);
  const diyasY = useTransform(scrollYProgress, [0, 1], ['0%', '6%']);
  const modelY = useTransform(scrollYProgress, [0, 1], ['0%', '5%']);
  const modelOpacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.72]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -56]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.72], [1, 0.15]);

  return (
    <section
      ref={sectionRef}
      id="home"
      aria-label="Sri Vinayaga Textiles Hero"
      className="relative flex min-h-screen w-full flex-col overflow-hidden bg-[var(--color-obsidian)] lg:h-screen lg:min-h-[600px]"
    >
      {/* LAYER 1: Native Clean Temple Background (subtle scroll parallax) */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: "url('/assets/temple-background-clean.jpg')",
          y: bgY,
        }}
        initial={{ opacity: 0, scale: 1.03 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.25, ease: [0.22, 1, 0.36, 1] }}
      />

      {/* LAYER 2: Three Independent Transparent Hanging Diyas */}
      <motion.div
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{ y: diyasY }}
        initial={{ opacity: 0, scale: 1.03 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.25, ease: [0.22, 1, 0.36, 1] }}
      >
        <SwingingDiyas />
      </motion.div>

      {/* Whisper-subtle left-edge scrim only for guaranteed mobile/tablet legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-b from-[#1a0801]/55 via-[#1a0801]/25 to-[#1a0801]/45 lg:bg-gradient-to-r lg:from-[#1e0a02]/38 lg:via-transparent lg:to-transparent lg:w-[48%]"
      />

      {/* LAYER 2B: Foreground Saree Model (GPU WebGL silk-only breeze shader + smooth scroll glide) */}
      <motion.div
        className="pointer-events-none relative z-10 order-3 mt-auto flex w-full justify-end self-end overflow-visible lg:pointer-events-none lg:absolute lg:inset-0 lg:order-none lg:mt-0 lg:block"
        style={{ y: modelY, opacity: modelOpacity }}
        initial={{ opacity: 0, y: 42 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.15, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
      >
        <SilkSareeCanvas
          imageSrc="/assets/Landing-Page-Asset-1.png"
          maskSrc="/assets/saree-mask.png"
          alt="Model gracefully draped in a maroon-red Sri Vinayaga silk saree with intricate gold zari detailing and jasmine flowers"
          className="ml-auto block h-auto w-[96%] max-w-[540px] select-none object-contain object-bottom sm:w-[76%] sm:max-w-[620px] md:w-[68%] md:max-w-[680px] lg:absolute lg:bottom-[-2.2%] lg:right-[1.8%] lg:ml-0 lg:h-[96.2vh] lg:w-auto lg:max-w-[66vw] xl:right-[2.2%]"
        />
      </motion.div>

      {/* LAYER 3: Editorial Hero Content (scrolls smoothly with the page under static Navbar) */}
      <div className="relative z-20 flex w-full flex-col pt-[108px] sm:pt-[124px] lg:h-full lg:pt-0">
        <motion.div
          style={{ y: copyY, opacity: copyOpacity }}
          className="relative z-20 px-6 pb-4 pt-6 sm:px-10 sm:pt-8 lg:px-0 lg:pb-0 lg:pt-0 lg:absolute lg:left-[6.35vw] lg:top-[31.2vh] lg:max-w-[42vw]"
        >
          {/* Decorative gold horizontal rule + lotus ornament */}
          <LotusOrnament className="mb-4 sm:mb-5 lg:mb-[2.3vh]" />

          {/* Main Headline with staggered word reveal */}
          <h1
            className="font-serif text-[clamp(42px,10.5vw,56px)] font-normal leading-[1.03] tracking-[-0.012em] text-[var(--color-ivory)] sm:text-[clamp(52px,7.6vw,68px)] lg:text-[clamp(56px,5.08vw,106px)] lg:leading-[1.035]"
            aria-label="Drape the Timeless Elegance"
          >
            <span className="block overflow-hidden pb-[0.04em]">
              {lineOneWords.map((word, index) => (
                <motion.span
                  key={word}
                  className="mr-[0.23em] inline-block font-normal not-italic last:mr-0"
                  initial={{ opacity: 0, y: '100%' }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.85,
                    delay: 0.42 + index * 0.1,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  {word}
                </motion.span>
              ))}
            </span>
            <span className="block overflow-hidden pb-[0.08em]">
              {lineTwoWords.map((word, index) => (
                <motion.span
                  key={word}
                  className="mr-[0.23em] inline-block font-normal italic last:mr-0"
                  initial={{ opacity: 0, y: '100%' }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.85,
                    delay: 0.62 + index * 0.11,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  {word}
                </motion.span>
              ))}
            </span>
          </h1>

          {/* Supporting Description */}
          <motion.p
            className="mt-4 max-w-[340px] text-[15px] font-normal leading-[1.45] tracking-[0.005em] text-[var(--color-ivory-muted)] sm:mt-5 sm:max-w-[440px] sm:text-[17px] lg:mt-[1.6vh] lg:max-w-[32.5vw] lg:text-[clamp(16px,1.56vw,31px)] lg:leading-[1.36]"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.86, ease: [0.22, 1, 0.36, 1] }}
          >
            Experience the heritage of saree weaving in every thread.
          </motion.p>

          {/* Call-to-Action Button */}
          <motion.div
            className="mt-6 sm:mt-7 lg:mt-[4.35vh]"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 1.0, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.button
              type="button"
              onClick={onExploreClick}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.985 }}
              className="cta-glow group inline-flex cursor-pointer items-center justify-center gap-2 rounded-[10px] border-[1.25px] border-[var(--color-gold-border)] bg-[#1f0a02]/25 px-5 py-3 text-[14px] font-medium leading-none tracking-[0.015em] text-[var(--color-ivory)] backdrop-blur-[1px] sm:px-6 sm:py-3.5 sm:text-[15px] lg:rounded-[11px] lg:px-[1.5vw] lg:py-[1.6vh] lg:text-[clamp(14px,1.15vw,21px)] lg:gap-[0.45vw]"
            >
              <span>Explore Collection</span>
              <ArrowRight
                className="h-[1em] w-[1em] stroke-[2] transition-transform duration-300 ease-out group-hover:translate-x-1"
                aria-hidden="true"
              />
            </motion.button>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
