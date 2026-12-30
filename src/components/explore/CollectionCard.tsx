import { motion } from 'framer-motion';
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
  shimmerColor: [number, number, number];
  phaseOffset: number;
  waveSpeed: number;
  waveAngle: number;
  waveAmplitude: number;
  foldLightStrength?: number;
  sheenStrength?: number;
  bgPosition: string;
}

interface CollectionCardProps {
  item: CollectionItem;
  index: number;
  onSelect: (item: CollectionItem) => void;
}

export function CollectionCard({ item, index, onSelect }: CollectionCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 32, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: false, amount: 0.15 }}
      transition={{
        duration: 0.62,
        delay: 0.06 + index * 0.08,
        ease: [0.22, 1, 0.36, 1],
      }}
      onClick={() => onSelect(item)}
      className="group relative aspect-[1.08/1] w-full max-w-full cursor-pointer overflow-hidden rounded-[20px] border border-[#e3c694]/70 bg-[#e7be89] shadow-[0_14px_34px_rgba(74,16,16,0.12)] transition-shadow duration-400 hover:shadow-[0_22px_48px_rgba(74,16,16,0.2)] sm:rounded-[22px] xl:aspect-[1.15/1]"
    >
      {/* Layer 1: Stationary sandstone temple background (zero jarring bounce) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          src="/assets/explore/temple-bg.png"
          alt=""
          style={{ objectPosition: item.bgPosition }}
          className="h-full w-full max-w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          draggable={false}
        />
      </div>

      {/* Soft bottom vignette so compact glass button stays crisp without altering outfit colors */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%] bg-gradient-to-t from-[#240b03]/38 via-[#240b03]/10 to-transparent"
      />

      {/* Layer 2: Stationary female model — ONLY masked fabric gently breathes in the breeze */}
      <div className="pointer-events-none absolute inset-0 flex items-end justify-center overflow-hidden">
        <FabricLayerCanvas
          imageSrc={item.imageSrc}
          maskSrc={item.maskSrc}
          alt={item.alt}
          width={item.width}
          height={item.height}
          phaseOffset={item.phaseOffset}
          speed={item.waveSpeed}
          waveAngle={item.waveAngle}
          amplitude={item.waveAmplitude}
          foldLightStrength={item.foldLightStrength ?? 0.13}
          sheenStrength={item.sheenStrength ?? 0.065}
          shimmerColor={item.shimmerColor}
          className="h-full w-full max-w-full select-none object-cover object-top"
        />
      </div>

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
