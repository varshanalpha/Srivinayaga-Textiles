import { motion } from 'framer-motion';

interface LotusOrnamentProps {
  className?: string;
}

export function LotusOrnament({ className = '' }: LotusOrnamentProps) {
  return (
    <motion.div
      aria-hidden="true"
      className={`flex items-center gap-[0.9vw] max-md:gap-3 ${className}`}
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.9, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.span
        className="block h-[1.5px] w-[15vw] min-w-[110px] max-w-[300px] bg-gradient-to-r from-[#e5c27a] via-[#f1d083] to-[#f4d78e] opacity-95 origin-left"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.85, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
      />
      <svg
        viewBox="0 0 64 38"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-[3.1vw] min-w-[34px] max-w-[60px] h-auto shrink-0"
      >
        <defs>
          <linearGradient id="lotusGoldStroke" x1="0" y1="0" x2="0" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fbe39c" />
            <stop offset="55%" stopColor="#f0ca72" />
            <stop offset="100%" stopColor="#d9aa4e" />
          </linearGradient>
          <linearGradient id="lotusCenterFill" x1="32" y1="6" x2="32" y2="31" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f3c66c" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#9c5412" stopOpacity="0.45" />
          </linearGradient>
        </defs>
        {/* Center petal */}
        <path
          d="M32 3.5C37.5 11.2 40.2 19.6 32 31.2C23.8 19.6 26.5 11.2 32 3.5Z"
          fill="url(#lotusCenterFill)"
          stroke="url(#lotusGoldStroke)"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* Inner left petal */}
        <path
          d="M27.6 30.8C20.2 26.8 15.8 20.6 15.8 9.2C22.4 12.2 27 17.5 29.4 26.2"
          stroke="url(#lotusGoldStroke)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Inner right petal */}
        <path
          d="M36.4 30.8C43.8 26.8 48.2 20.6 48.2 9.2C41.6 12.2 37 17.5 34.6 26.2"
          stroke="url(#lotusGoldStroke)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Outer left petal */}
        <path
          d="M31.6 31.8C24.2 35.8 12.2 33.4 4.2 21.8C12 18.8 21.2 21.8 28.4 29.8"
          stroke="url(#lotusGoldStroke)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Outer right petal */}
        <path
          d="M32.4 31.8C39.8 35.8 51.8 33.4 59.8 21.8C52 18.8 42.8 21.8 35.6 29.8"
          stroke="url(#lotusGoldStroke)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </motion.div>
  );
}
