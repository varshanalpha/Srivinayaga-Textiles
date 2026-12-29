import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

export type ModalState = { type: 'explore' | 'about' | 'contact' } | null;

interface PreviewModalProps {
  modal: ModalState;
  onClose: () => void;
}

const INFO_CONTENT: Record<
  NonNullable<ModalState>['type'],
  { title: string; subtitle: string; body: string }
> = {
  explore: {
    title: 'The Heritage Collection',
    subtitle: 'Curated Handloom Silk Sarees',
    body: 'Supabase is connected and ready for the product catalogue. Once your products table and images are set up, this collection will load live from your database.',
  },
  about: {
    title: 'Our Heritage',
    subtitle: 'Sri Vinayaga Textiles',
    body: 'Rooted in classical South Indian weaving traditions, every Sri Vinayaga saree celebrates master craftsmanship, pure mulberry silk, and timeless zari motifs.',
  },
  contact: {
    title: 'Connect With Us',
    subtitle: 'Private Styling & Boutique Inquiries',
    body: 'Boutique appointment booking and customer inquiries can now be backed directly by your connected Supabase project.',
  },
};

export function PreviewModal({ modal, onClose }: PreviewModalProps) {
  useEffect(() => {
    if (!modal) return;
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [modal, onClose]);

  return (
    <AnimatePresence>
      {modal && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="svt-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f0501]/70 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-2xl border border-[#ead098]/40 bg-[#1e0b03]/95 p-7 text-center shadow-[0_28px_80px_rgba(0,0,0,0.75)]"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="absolute right-4 top-4 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#ead098]/30 text-[#efe7da] transition-colors hover:border-[#f8d47c] hover:text-[#f8d47c]"
            >
              <X className="h-4 w-4" />
            </button>

            <img
              src="/assets/Logo.png"
              alt="Sri Vinayaga Textiles"
              className="mx-auto mb-4 h-16 w-auto object-contain"
              draggable={false}
            />
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#f0ca72]">
              {INFO_CONTENT[modal.type].subtitle}
            </p>
            <h2
              id="svt-modal-title"
              className="mt-2 font-serif text-3xl font-normal italic text-[#faf5eb]"
            >
              {INFO_CONTENT[modal.type].title}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#e6dac8]">
              {INFO_CONTENT[modal.type].body}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="signup-glow mt-6 inline-flex cursor-pointer items-center justify-center rounded-xl bg-[var(--color-gold-champagne)] px-7 py-2.5 text-sm font-medium text-[var(--color-btn-ink)]"
            >
              Return to Showcase
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
