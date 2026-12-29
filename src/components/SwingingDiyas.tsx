import { useEffect, useRef } from 'react';

const BG_W = 1672;
const BG_H = 941;
const DIYA_ASPECT = 666 / 2000; // exact aspect ratio of supplied hanging-diya.png

interface DiyaPlacement {
  id: string;
  /** Horizontal center as percentage of temple scene width (1672) */
  centerXPct: number;
  /** Vertical top offset as percentage of temple scene height (941); negative keeps top chain anchored off-edge */
  topPct: number;
  /** Full lamp+chain image height as percentage of temple scene height (941) */
  heightPct: number;
  swingClass: string;
  glowClass: string;
  /** Subtle depth cues matching reference lighting without altering the lamp */
  filter: string;
  flameClasses: [string, string, string];
}

// Exact 3 flame centroids measured directly from supplied hanging-diya.png (666 × 2000)
const FLAME_ANCHORS: ReadonlyArray<{ x: number; y: number }> = [
  { x: 27.89, y: 73.82 },
  { x: 51.85, y: 75.56 },
  { x: 71.9, y: 73.71 },
];

// Positioned to match the approved SRI VINAYAGA TEXTILES temple reference composition
const DIYAS: DiyaPlacement[] = [
  {
    id: 'diya-left',
    centerXPct: 38.94,
    topPct: -8.9,
    heightPct: 44.6,
    swingClass: 'diya-swing-1',
    glowClass: 'diya-glow-1',
    filter: 'brightness(0.95) drop-shadow(0 0 14px rgba(255, 166, 48, 0.18))',
    flameClasses: ['flame-flicker-1', 'flame-flicker-2', 'flame-flicker-3'],
  },
  {
    id: 'diya-center',
    centerXPct: 58.91,
    topPct: -1.1,
    heightPct: 44.1,
    swingClass: 'diya-swing-2',
    glowClass: 'diya-glow-2',
    filter: 'brightness(0.93) drop-shadow(0 0 12px rgba(255, 162, 46, 0.16))',
    flameClasses: ['flame-flicker-4', 'flame-flicker-5', 'flame-flicker-6'],
  },
  {
    id: 'diya-right',
    centerXPct: 89.83,
    topPct: -1.7,
    heightPct: 45.2,
    swingClass: 'diya-swing-3',
    glowClass: 'diya-glow-3',
    filter: 'brightness(0.97) drop-shadow(0 0 16px rgba(255, 170, 52, 0.2))',
    flameClasses: ['flame-flicker-2', 'flame-flicker-6', 'flame-flicker-4'],
  },
];

export function SwingingDiyas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const stage = stageRef.current;
    if (!container || !stage) return;

    // Lock the diya coordinate space 1:1 to the clean temple background's cover/center transform
    const syncToBackground = () => {
      const cw = container.clientWidth;
      const ch = container.clientHeight;
      if (cw === 0 || ch === 0) return;
      const scale = Math.max(cw / BG_W, ch / BG_H);
      const tx = (cw - BG_W * scale) * 0.5;
      const ty = (ch - BG_H * scale) * 0.5;
      stage.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`;
    };

    syncToBackground();
    const ro = new ResizeObserver(syncToBackground);
    ro.observe(container);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[1] overflow-hidden"
    >
      <div
        ref={stageRef}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: `${BG_W}px`,
          height: `${BG_H}px`,
          transformOrigin: '0 0',
          willChange: 'transform',
        }}
      >
        {DIYAS.map((diya) => {
          const heightPx = (diya.heightPct / 100) * BG_H;
          const widthPx = heightPx * DIYA_ASPECT;
          const leftPx = (diya.centerXPct / 100) * BG_W - widthPx * 0.5;
          const topPx = (diya.topPct / 100) * BG_H;

          return (
            <div
              key={diya.id}
              className={diya.swingClass}
              style={{
                position: 'absolute',
                left: `${leftPx}px`,
                top: `${topPx}px`,
                width: `${widthPx}px`,
                height: `${heightPx}px`,
                transformOrigin: '50% 0%',
                willChange: 'transform',
              }}
            >
              {/* Soft warm golden ambient glow attached directly around the three oil flames */}
              <div
                className={diya.glowClass}
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '74%',
                  width: `${widthPx * 1.95}px`,
                  height: `${widthPx * 1.65}px`,
                  transform: 'translate(-50%, -50%)',
                  borderRadius: '9999px',
                  background:
                    'radial-gradient(circle, rgba(255, 198, 92, 0.34) 0%, rgba(245, 150, 42, 0.14) 36%, rgba(190, 86, 12, 0.04) 64%, rgba(0, 0, 0, 0) 78%)',
                  mixBlendMode: 'screen',
                  willChange: 'opacity, transform',
                }}
              />

              {/* Supplied transparent brass hanging diya + chain + three flames (unmodified) */}
              <img
                src="/assets/hanging-diya.png"
                alt=""
                className="block h-full w-full select-none object-contain"
                style={{ filter: diya.filter }}
                draggable={false}
              />

              {/* Subtle attached flame flicker shimmer cores anchored to exact wick centroids */}
              {FLAME_ANCHORS.map((flame, idx) => (
                <div
                  key={idx}
                  className={diya.flameClasses[idx]}
                  style={{
                    position: 'absolute',
                    left: `${flame.x}%`,
                    top: `${flame.y}%`,
                    width: '14%',
                    height: '7.5%',
                    marginLeft: '-7%',
                    marginTop: '-4.2%',
                    borderRadius: '50% 50% 42% 42%',
                    transformOrigin: '50% 88%',
                    background:
                      'radial-gradient(ellipse at 50% 66%, rgba(255, 252, 226, 0.72) 0%, rgba(255, 206, 98, 0.38) 40%, rgba(242, 130, 28, 0.12) 68%, rgba(242, 130, 28, 0) 82%)',
                    mixBlendMode: 'screen',
                    willChange: 'transform, opacity',
                  }}
                />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
