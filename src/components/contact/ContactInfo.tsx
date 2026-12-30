import { motion } from 'framer-motion';
import { Mail, MapPin, Phone } from 'lucide-react';

const INFO_ITEMS = [
  {
    id: 'store',
    icon: MapPin,
    title: 'Our Store',
    lines: [
      'Pulivendula Ring Road,',
      'Near New Bus Stand, Pulivendula,',
      'Kadapa District – 516390, Andhra Pradesh.',
    ],
  },
  {
    id: 'phone',
    icon: Phone,
    title: 'Call Us',
    lines: ['+91 79897 20070', '+91 63039 58963'],
  },
  {
    id: 'email',
    icon: Mail,
    title: 'Email Us',
    lines: ['info.srivinayagatextiles@gmail.com'],
  },
];

export function ContactInfo() {
  return (
    <motion.div
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.78, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="flex w-full min-w-0 flex-col justify-center"
    >
      <div className="space-y-5">
        {INFO_ITEMS.map(({ id, icon: Icon, title, lines }, idx) => (
          <motion.div
            key={id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.28 + idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-start gap-3.5"
          >
            <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#e3c485] bg-[#f8e6c2]/85 text-[#641C25] shadow-[inset_0_1px_1px_rgba(255,255,255,0.75)]">
              <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3 className="font-serif text-[18px] font-bold leading-snug text-[#641C25]">
                {title}
              </h3>
              {lines.map((line) => (
                <p
                  key={line}
                  className="font-sans text-[13.5px] leading-[1.45] text-[#38231C] break-words sm:text-[14px]"
                >
                  {line}
                </p>
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Thin horizontal gold divider */}
      <div
        aria-hidden="true"
        className="my-5 h-[1.5px] w-full max-w-[260px] rounded-full bg-gradient-to-r from-[#C58A22] via-[#e3b963] to-transparent"
      />

      {/* Traditional Heritage Quote */}
      <figure className="relative max-w-[290px]">
        <span
          aria-hidden="true"
          className="font-serif text-[34px] font-bold leading-none text-[#C58A22]"
        >
          “
        </span>
        <blockquote className="-mt-4 pl-5 font-serif text-[16.5px] italic font-semibold leading-[1.4] text-[#641C25]">
          Tradition in Every Weave,
          <br />
          Elegance in Every Drape.
          <span
            aria-hidden="true"
            className="ml-1 inline-block align-bottom font-serif text-[26px] font-bold leading-none text-[#C58A22]"
          >
            ”
          </span>
        </blockquote>

        {/* Small centered gold lotus ornament beneath quote */}
        <div aria-hidden="true" className="mt-2.5 flex items-center gap-2 pl-4">
          <span className="h-[1px] w-10 bg-gradient-to-r from-transparent to-[#C58A22]/75" />
          <svg viewBox="0 0 64 38" fill="none" className="h-[18px] w-[30px] shrink-0">
            <path
              d="M32 4C37 11.4 39.2 19.8 32 30.8C24.8 19.8 27 11.4 32 4Z"
              stroke="#C58A22"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path
              d="M27.8 30.4C20.5 26.6 16.2 20.6 16.2 9.8C22.4 12.6 26.8 17.8 29.2 26"
              stroke="#C58A22"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M36.2 30.4C43.5 26.6 47.8 20.6 47.8 9.8C41.6 12.6 37.2 17.8 34.8 26"
              stroke="#C58A22"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M31.6 31.6C24.2 35.4 12.4 33.2 4.8 22.2C12.4 19.4 21.2 22.2 28.4 29.6"
              stroke="#C58A22"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M32.4 31.6C39.8 35.4 51.6 33.2 59.2 22.2C51.6 19.4 42.8 22.2 35.6 29.6"
              stroke="#C58A22"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="h-[1px] w-10 bg-gradient-to-l from-transparent to-[#C58A22]/75" />
        </div>
      </figure>
    </motion.div>
  );
}
