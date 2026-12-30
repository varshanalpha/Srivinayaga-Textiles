let activeRafId: number | null = null;
let cancelListenersAttached = false;

// Silky editorial ease-in-out cubic curve (fast enough to feel responsive, slow enough to feel luxurious)
function easeInOutCubic(t: number): number {
  return t < 0.5
    ? 4 * t * t * t
    : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function cancelSmoothScroll(): void {
  if (activeRafId !== null) {
    window.cancelAnimationFrame(activeRafId);
    activeRafId = null;
  }
  detachCancelListeners();
}

function attachCancelListeners(): void {
  if (cancelListenersAttached) return;
  cancelListenersAttached = true;
  window.addEventListener('wheel', cancelSmoothScroll, { passive: true, once: true });
  window.addEventListener('touchstart', cancelSmoothScroll, { passive: true, once: true });
  window.addEventListener('pointerdown', cancelSmoothScroll, { passive: true, once: true });
}

function detachCancelListeners(): void {
  if (!cancelListenersAttached) return;
  cancelListenersAttached = false;
  window.removeEventListener('wheel', cancelSmoothScroll);
  window.removeEventListener('touchstart', cancelSmoothScroll);
  window.removeEventListener('pointerdown', cancelSmoothScroll);
}

/**
 * Smoothly scrolls the window to a target section ID (e.g., 'home' or 'explore')
 * using a luxury cubic-eased requestAnimationFrame loop. Respects prefers-reduced-motion.
 */
export function smoothScrollToSection(
  sectionId: string,
  options: { duration?: number; offset?: number; instant?: boolean; onComplete?: () => void } = {}
): void {
  const targetEl = document.getElementById(sectionId);
  if (!targetEl) return;

  const { duration = 900, offset = 0, instant = false, onComplete } = options;
  const targetTop = Math.max(
    0,
    targetEl.getBoundingClientRect().top + window.scrollY - offset
  );

  cancelSmoothScroll();

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (instant || prefersReduced || Math.abs(targetTop - window.scrollY) < 2) {
    window.scrollTo(0, targetTop);
    onComplete?.();
    return;
  }

  const startY = window.scrollY;
  const delta = targetTop - startY;
  // Slightly scale duration with travel distance for consistent cinematic feel
  const effectiveDuration = Math.min(1150, Math.max(580, Math.abs(delta) * 0.95 || duration));
  const startTime = performance.now();

  attachCancelListeners();

  const step = (now: number) => {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / effectiveDuration);
    const eased = easeInOutCubic(progress);

    window.scrollTo(0, startY + delta * eased);

    if (progress < 1) {
      activeRafId = window.requestAnimationFrame(step);
    } else {
      activeRafId = null;
      detachCancelListeners();
      onComplete?.();
    }
  };

  activeRafId = window.requestAnimationFrame(step);
}
