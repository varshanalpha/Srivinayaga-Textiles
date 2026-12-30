import { motion } from 'framer-motion';

export function ContactArtwork() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: 18 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.85, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
      className="flex w-full min-w-0 justify-center"
    >
      <img
        src="/assets/contact/saree-arch.png"
        alt="Folded crimson, purple, teal, and gold Banarasi silk sarees beside a lit brass lamp and pink lotus inside an ornate golden arch"
        className="block h-auto max-h-[390px] w-auto max-w-full select-none object-contain drop-shadow-[0_18px_34px_rgba(100,28,37,0.16)] sm:max-h-[430px] lg:max-h-[470px]"
        draggable={false}
      />
    </motion.div>
  );
}
