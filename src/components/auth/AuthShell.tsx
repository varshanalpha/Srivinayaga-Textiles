import { useEffect, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { CardLotusDivider, FloralCorner } from './AuthDecorations';

interface AuthShellProps {
  title: string;
  subtitle: string;
  onClose: () => void;
  compact?: boolean;
  children: ReactNode;
}

export function AuthShell({
  title,
  subtitle,
  onClose,
  compact = false,
  children,
}: AuthShellProps) {
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-card-title"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#140702]/38 p-4 backdrop-blur-[10px] sm:p-6 lg:justify-end lg:pr-[3vw] lg:pl-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      onClick={onClose}
    >
      <motion.div
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, y: 20, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 14, scale: 0.985 }}
        transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
        className={`relative my-auto w-full max-w-[495px] overflow-hidden rounded-[24px] border-[1.5px] border-[#e6c67c] bg-gradient-to-b from-[#fcf6ec] via-[#fbf4e7] to-[#f8efe0] shadow-[0_28px_80px_rgba(12,4,1,0.58),0_0_0_1px_rgba(248,212,124,0.22),0_0_40px_rgba(240,192,98,0.16)] ${
          compact
            ? 'px-6 py-6 sm:px-9 sm:py-7'
            : 'px-6 py-8 sm:px-10 sm:py-10'
        }`}
      >
        {/* Subtle gold floral corner ornaments */}
        <FloralCorner position="top-right" />
        <FloralCorner position="bottom-left" />
        <FloralCorner position="bottom-right" />

        {/* Subtle close button (top-left so it never overlaps the top-right mandala floral) */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close authentication page and return home"
          className="absolute left-4 top-4 z-20 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#d6b882]/55 bg-[#fbf4e7]/75 text-[#5b2a19]/75 transition-colors duration-200 hover:border-[#8c1d2c] hover:bg-[#5b0711]/8 hover:text-[#5b0711]"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Card content */}
        <div className="relative z-10">
          <CardLotusDivider className={compact ? 'mb-2' : 'mb-3.5'} />

          <h1
            id="auth-card-title"
            className={`text-center font-serif font-semibold tracking-[-0.015em] text-[#240a05] ${
              compact
                ? 'text-[clamp(28px,2.4vw,38px)] leading-[1.12]'
                : 'text-[clamp(32px,2.8vw,42px)] leading-[1.1]'
            }`}
          >
            {title}
          </h1>

          <p
            className={`mt-2 text-center font-sans text-[#2d1a14]/90 ${
              compact ? 'text-[13.5px] sm:text-[14.5px]' : 'text-[14px] sm:text-[15px]'
            }`}
          >
            {subtitle}
          </p>

          <div className={compact ? 'mt-5' : 'mt-7'}>{children}</div>
        </div>
      </motion.div>
    </motion.div>
  );
}
