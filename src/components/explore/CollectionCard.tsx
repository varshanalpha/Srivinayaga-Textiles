import { useRef, type MouseEvent } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { FabricLayerCanvas } from './FabricLayerCanvas';

export interface CollectionItem {
  id: string;
  label: string;
  imageSrc: string;
  maskSrc: string;
  width: number;
  height: number;
  alt: string;
  buttonBg: string;
  buttonBorder: string;
  buttonHoverBg: string;
  shimmerColor: [number, number, number];
  phaseOffset: number;
  floatDelay: number;
  bgPosition: string;
}

interface CollectionCardProps {
  item: CollectionItem;
  index: number;
  onSelect: (item: CollectionItem) => void;
}

export function CollectionCard({ item, index, onSelect }: CollectionCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  // Smooth GPU-accelerated mouse parallax separating model foreground from temple background
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 20, mass: 0.5 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 20, mass: 0.5 });

  const bgX = useTransform(smoothX, [-1, 1], [6, -6]);
  const bgY = useTransform(smoothY, [-1, 1], [4, -4]);
  const modelX = useTransform(smoothX, [-1, 1], [-5, 5]);
  const modelY = useTransform(smoothY, [-1, 1], [-3, 3]);

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set(((event.clientX - rect.left) / rect.width) * 2 - 1);
    mouseY.set(((event.clientY - rect.top) / rect.height) * 2 - 1);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <motion.article
      ref={cardRef}
      initial={{ opacity: 0, y: 26 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.72,
        delay: 0.14 + index * 0.09,
        ease: [0.22, 1, 0.36, 1],
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={() => onSelect(item)}
      className="group relative aspect-[1.08/1] w-full max-w-full cursor-pointer overflow-hidden rounded-[20px] border border-[#e3c694]/70 bg-[#e7be89] shadow-[0_14px_34px_rgba(74,16,16,0.12)] transition-shadow duration-400 hover:shadow-[0_22px_48px_rgba(74,16,16,0.2)] sm:rounded-[22px] xl:aspect-[1.15/1]"
    >
      {/* Layer 1: Sandstone temple background with subtle inverse parallax */}
      <motion.div
        aria-hidden="true"
        style={{ x: bgX, y: bgY }}
        className="pointer-events-none absolute -inset-2 overflow-hidden"
      >
        <img
          src="/assets/explore/temple-bg.png"
          alt=""
          style={{ objectPosition: item.bgPosition }}
          className="h-full w-full max-w-none scale-[1.04] object-cover transition-transform duration-700 ease-out group-hover:scale-[1.09]"
          draggable={false}
        />
      </motion.div>

      {/* Soft bottom vignette so compact glass button stays crisp without altering outfit colors */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%] bg-gradient-to-t from-[#240b03]/38 via-[#240b03]/10 to-transparent"
      />

      {/* Layer 2: Foreground transparent model strictly contained inside rounded card frame */}
      <motion.div
        style={{ x: modelX, y: modelY }}
        className="pointer-events-none absolute inset-0 flex items-end justify-center overflow-hidden"
      >
        <motion.div
          animate={{ y: [0, -3, 0] }}
          transition={{
            duration: 5.4 + index * 0.5,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: item.floatDelay,
          }}
          className="flex h-full w-full items-end justify-center"
        >
          <FabricLayerCanvas
            imageSrc={item.imageSrc}
            maskSrc={item.maskSrc}
            alt={item.alt}
            width={item.width}
            height={item.height}
            phaseOffset={item.phaseOffset}
            speed={0.95 + index * 0.08}
            amplitude={0.0028}
            sheenStrength={0.032}
            shimmerColor={item.shimmerColor}
            className="h-full w-full max-w-full select-none object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        </motion.div>
      </motion.div>

      {/* Subtle gold inner rim highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[20px] ring-1 ring-inset ring-white/25 sm:rounded-[22px]"
      />

      {/* Layer 3: Compact Glassmorphism Collection Button kept safely inside card boundaries */}
      <div className="absolute inset-x-0 bottom-3 z-10 flex justify-center px-3 sm:bottom-3.5">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(item);
          }}
          style={{
            backgroundColor: item.buttonBg,
            borderColor: item.buttonBorder,
          }}
          className="inline-flex max-w-full cursor-pointer items-center justify-center gap-2 rounded-full border px-4 py-2 text-[12.5px] font-medium leading-none tracking-[0.015em] text-[#fff8ee] shadow-[0_6px_18px_rgba(0,0,0,0.22),inset_0_1px_0_rgba(255,248,232,0.26)] backdrop-blur-md transition-all duration-300 group-hover:-translate-y-0.5 sm:px-5 sm:py-2 sm:text-[13px]"
        >
          <span className="whitespace-nowrap">{item.label}</span>
          <ArrowRight
            aria-hidden="true"
            className="h-3.5 w-3.5 shrink-0 text-[#f8e1a6] transition-transform duration-300 group-hover:translate-x-1"
          />
        </button>
      </div>
    </motion.article>
  );
}
