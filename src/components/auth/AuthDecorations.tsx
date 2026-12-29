interface FloralCornerProps {
  position: 'top-right' | 'bottom-left' | 'bottom-right';
  className?: string;
}

/** Delicate gold mandala floral corner line-art matching the luxury ivory card reference */
export function FloralCorner({ position, className = '' }: FloralCornerProps) {
  const rotationClass =
    position === 'top-right'
      ? 'right-0 top-0 rotate-0'
      : position === 'bottom-right'
        ? 'right-0 bottom-0 rotate-90'
        : 'left-0 bottom-0 rotate-180';

  const sizeClass =
    position === 'top-right'
      ? 'h-[155px] w-[155px] sm:h-[178px] sm:w-[178px]'
      : 'h-[120px] w-[120px] sm:h-[140px] sm:w-[140px]';

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none absolute select-none ${rotationClass} ${sizeClass} ${className}`}
    >
      <g
        transform="translate(170, 10)"
        stroke="#d5a957"
        strokeWidth="1.05"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.46"
      >
        {/* Outer radiating lotus petals */}
        {[98, 120, 142, 164, 186, 208].map((deg) => (
          <g key={`outer-${deg}`} transform={`rotate(${deg})`}>
            <path d="M0 0 C-14 -34 -20 -68 0 -106 C20 -68 14 -34 0 0Z" />
            <path d="M0 -18 C-7 -42 -9 -64 0 -86 C9 -64 7 -42 0 -18Z" opacity="0.7" />
          </g>
        ))}

        {/* Mid layered pointed petals */}
        {[109, 131, 153, 175, 197].map((deg) => (
          <g key={`mid-${deg}`} transform={`rotate(${deg})`}>
            <path d="M0 0 C-11 -26 -14 -50 0 -76 C14 -50 11 -26 0 0Z" />
            <line x1="0" y1="-16" x2="0" y2="-62" opacity="0.55" />
          </g>
        ))}

        {/* Inner concentric scalloped arcs & dots */}
        <circle cx="0" cy="0" r="34" opacity="0.65" />
        <circle cx="0" cy="0" r="24" opacity="0.55" />
        <circle cx="0" cy="0" r="14" opacity="0.5" />

        {/* Delicate outer floral tendrils */}
        {[114, 148, 182].map((deg) => (
          <g key={`tip-${deg}`} transform={`rotate(${deg})`}>
            <path d="M-8 -94 C-16 -108 -10 -122 0 -128 C10 -122 16 -108 8 -94" opacity="0.55" />
            <circle cx="0" cy="-114" r="2.2" fill="#d5a957" opacity="0.55" />
          </g>
        ))}
      </g>
    </svg>
  );
}

/** Centered small gold lotus ornament flanked by fine champagne-gold horizontal rules */
export function CardLotusDivider({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`flex items-center justify-center gap-3 ${className}`}>
      <span className="h-[1px] w-10 bg-gradient-to-r from-transparent to-[#d6a244]/85" />
      <svg
        viewBox="0 0 64 38"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-[26px] w-[42px] shrink-0"
      >
        <defs>
          <linearGradient id="cardLotusGold" x1="0" y1="0" x2="0" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#e8bf68" />
            <stop offset="65%" stopColor="#cf9635" />
            <stop offset="100%" stopColor="#b97d22" />
          </linearGradient>
        </defs>
        <path
          d="M32 4C37 11.4 39.2 19.8 32 30.8C24.8 19.8 27 11.4 32 4Z"
          stroke="url(#cardLotusGold)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M27.8 30.4C20.5 26.6 16.2 20.6 16.2 9.8C22.4 12.6 26.8 17.8 29.2 26"
          stroke="url(#cardLotusGold)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M36.2 30.4C43.5 26.6 47.8 20.6 47.8 9.8C41.6 12.6 37.2 17.8 34.8 26"
          stroke="url(#cardLotusGold)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M31.6 31.6C24.2 35.4 12.4 33.2 4.8 22.2C12.4 19.4 21.2 22.2 28.4 29.6"
          stroke="url(#cardLotusGold)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M32.4 31.6C39.8 35.4 51.6 33.2 59.2 22.2C51.6 19.4 42.8 22.2 35.6 29.6"
          stroke="url(#cardLotusGold)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="h-[1px] w-10 bg-gradient-to-l from-transparent to-[#d6a244]/85" />
    </div>
  );
}
