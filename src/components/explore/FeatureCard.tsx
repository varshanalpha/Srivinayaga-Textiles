import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';

interface FeatureCardProps {
  icon: LucideIcon;
  title: string;
  index: number;
}

export function FeatureCard({ icon: Icon, title, index }: FeatureCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: false, amount: 0.2 }}
      transition={{
        duration: 0.55,
        delay: 0.08 + index * 0.09,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{ y: -2 }}
      className="group flex w-full min-w-0 items-center gap-3.5 rounded-full border border-[#e5c998]/75 bg-[#fff8ee]/72 px-2.5 py-2 shadow-[0_6px_22px_rgba(74,16,16,0.06),inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-md transition-all duration-300 hover:border-[#d99b24]/70 hover:bg-[#fffaf2]/90 hover:shadow-[0_10px_28px_rgba(74,16,16,0.1)]"
    >
      <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#ebd2af] bg-gradient-to-br from-[#fae4b8] to-[#f1d194] text-[#4A1010] shadow-[inset_0_1px_2px_rgba(255,255,255,0.75)] transition-transform duration-300 group-hover:scale-105">
        <Icon className="h-[20px] w-[20px] stroke-[1.75] transition-transform duration-300 group-hover:rotate-[-4deg]" />
      </div>
      <span className="min-w-0 pr-2.5 font-['Times_New_Roman',Times,serif] text-[16px] font-bold leading-snug tracking-[0.005em] text-[#4A1010] sm:text-[17px] xl:text-[17.5px]">
        {title}
      </span>
    </motion.div>
  );
}
