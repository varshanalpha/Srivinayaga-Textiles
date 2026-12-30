import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';

interface AnimatedStatProps {
  icon: LucideIcon;
  value: string;
  label: string;
  /** Numeric target for smooth count-up; omit for text values like "Madurai" */
  countTo?: number;
  suffix?: string;
  index: number;
}

export function AnimatedStat({
  icon: Icon,
  value,
  label,
  countTo,
  suffix = '',
  index,
}: AnimatedStatProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const [displayValue, setDisplayValue] = useState<string>(value);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (!inView || countTo === undefined || hasAnimated.current) return;
    hasAnimated.current = true;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplayValue(value);
      return;
    }

    const duration = 1200;
    const start = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // Smooth ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      const current = Math.round(eased * countTo);
      setDisplayValue(`${current}${suffix}`);
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setDisplayValue(value);
      }
    };

    setDisplayValue(`0${suffix}`);
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [inView, countTo, suffix, value]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.6, delay: 0.08 + index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col items-center px-3 py-2 text-center"
    >
      <Icon
        className="h-8 w-8 text-[#C58A24] sm:h-9 sm:w-9"
        strokeWidth={1.6}
        aria-hidden="true"
      />
      <p
        style={{ fontVariantNumeric: 'lining-nums tabular-nums' }}
        className="mt-2 font-['Times_New_Roman',Times,serif] text-[clamp(28px,2.45vw,38px)] font-bold leading-none tracking-[-0.01em] text-[#54151C]"
      >
        {displayValue}
      </p>
      <p className="mt-1.5 font-sans text-[13.5px] font-medium text-[#33221C] sm:text-[14.5px]">
        {label}
      </p>
    </motion.div>
  );
}
