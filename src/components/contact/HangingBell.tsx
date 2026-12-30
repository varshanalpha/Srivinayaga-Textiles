import { useEffect, useRef } from 'react';
import gsap from 'gsap';

interface HangingBellProps {
  /** Maximum swing angle in degrees (bell rotates from -angle to +angle) */
  angle: number;
  /** Duration of one half-swing (seconds) */
  duration: number;
  /** Initial phase delay (seconds) so both bells swing independently */
  delay?: number;
  /** Positioning and responsive sizing classes */
  className?: string;
}

export function HangingBell({
  angle,
  duration,
  delay = 0,
  className = '',
}: HangingBellProps) {
  const bellRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = bellRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      // Exact top suspension ring of supplied temple-bell.png sits at 49.83% horizontally
      gsap.set(el, {
        rotation: -angle,
        transformOrigin: '49.83% 0%',
      });

      gsap.to(el, {
        rotation: angle,
        duration,
        delay,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    }, bellRef);

    return () => ctx.revert();
  }, [angle, duration, delay]);

  return (
    <div
      ref={bellRef}
      aria-hidden="true"
      className={`pointer-events-none select-none will-change-transform ${className}`}
      style={{ transformOrigin: '49.83% 0%' }}
    >
      <img
        src="/assets/contact/temple-bell.png"
        alt=""
        className="block h-full w-auto max-w-none select-none object-contain object-top"
        draggable={false}
      />
    </div>
  );
}
