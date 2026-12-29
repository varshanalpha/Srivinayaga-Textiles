import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Menu, X } from 'lucide-react';

export type NavKey = 'home' | 'explore' | 'about' | 'contact';

interface NavbarProps {
  activeNav: NavKey;
  onSelectNav: (nav: NavKey) => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
}

const EXPLORE_COLLECTIONS = [
  'Kanjivaram Silk Sarees',
  'Banarasi Zari Brocades',
  'Bridal Temple Weaves',
  'Heritage Handloom Editions',
];

export function Navbar({ activeNav, onSelectNav, onOpenAuth }: NavbarProps) {
  const [exploreOpen, setExploreOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setExploreOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setExploreOpen(false);
        setMobileMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const navLinks: Array<{ key: NavKey; label: string; hasDropdown?: boolean }> = [
    { key: 'home', label: 'Home' },
    { key: 'explore', label: 'Explore', hasDropdown: true },
    { key: 'about', label: 'About' },
    { key: 'contact', label: 'Contact' },
  ];

  const handleLinkClick = (key: NavKey, hasDropdown?: boolean) => {
    onSelectNav(key);
    if (hasDropdown) {
      setExploreOpen((prev) => !prev);
    } else {
      setExploreOpen(false);
      setMobileMenuOpen(false);
    }
  };

  return (
    <header className="relative z-40 w-full">
      <div className="relative flex w-full items-start justify-between px-5 pt-4 sm:px-8 sm:pt-5 lg:px-0 lg:pt-0">
        {/* Top-left Official Brand Logo — untouched PNG, no background or container */}
        <motion.a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            onSelectNav('home');
            setExploreOpen(false);
            setMobileMenuOpen(false);
          }}
          aria-label="Sri Vinayaga Textiles — Home"
          className="relative z-50 block shrink-0 lg:mt-[2.1vh] lg:ml-[4.9vw]"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <img
            src="/assets/Logo.png"
            alt="Sri Vinayaga Textiles logo"
            className="h-auto w-[108px] select-none object-contain sm:w-[132px] lg:w-[11.4vw] lg:min-w-[138px] lg:max-w-[235px]"
            draggable={false}
          />
        </motion.a>

        {/* Desktop Navigation — positioned accurately between logo and model/buttons as in reference */}
        <motion.nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center lg:mt-[5.25vh] lg:ml-[10.4vw] lg:mr-auto lg:gap-[3.9vw]"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
          {navLinks.map((item) => {
            const isActive = activeNav === item.key;
            if (item.hasDropdown) {
              return (
                <div
                  key={item.key}
                  ref={dropdownRef}
                  className="relative"
                  onMouseEnter={() => setExploreOpen(true)}
                  onMouseLeave={() => setExploreOpen(false)}
                >
                  <button
                    type="button"
                    aria-expanded={exploreOpen}
                    aria-haspopup="menu"
                    onClick={() => handleLinkClick(item.key, true)}
                    data-active={isActive}
                    className={`nav-underline flex cursor-pointer items-center gap-[0.35vw] text-[clamp(14px,1.26vw,24px)] font-medium leading-none tracking-[0.01em] transition-colors duration-250 ${
                      isActive
                        ? 'text-[var(--color-gold-active)]'
                        : 'text-[var(--color-ivory)] hover:text-[#f8d986]'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={`mt-[1px] h-[0.9em] w-[0.9em] stroke-[2.1] transition-transform duration-250 ${
                        exploreOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence>
                    {exploreOpen && (
                      <motion.div
                        role="menu"
                        initial={{ opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.98 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute left-0 top-[calc(100%+18px)] min-w-[230px] rounded-xl border border-[#ead098]/35 bg-[#1e0b03]/92 p-2 shadow-[0_20px_48px_rgba(0,0,0,0.65)] backdrop-blur-md"
                      >
                        {EXPLORE_COLLECTIONS.map((col) => (
                          <button
                            key={col}
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setExploreOpen(false);
                              onOpenAuth('signup');
                            }}
                            className="block w-full cursor-pointer rounded-lg px-3.5 py-2.5 text-left text-[13.5px] font-normal text-[#f5ede0] transition-colors duration-200 hover:bg-[#f8d47c]/12 hover:text-[#f8d47c]"
                          >
                            {col}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            }

            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleLinkClick(item.key)}
                data-active={isActive}
                className={`nav-underline cursor-pointer text-[clamp(14px,1.26vw,24px)] font-medium leading-none tracking-[0.01em] transition-colors duration-250 ${
                  isActive
                    ? 'text-[var(--color-gold-active)]'
                    : 'text-[var(--color-ivory)] hover:text-[#f8d986]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </motion.nav>

        {/* Desktop Auth Buttons — sleek, refined proportions with clear breathing room */}
        <motion.div
          className="hidden lg:flex items-center lg:mt-[3.4vh] lg:mr-[2.4vw] lg:gap-[1vw]"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onOpenAuth('login')}
            className="cta-glow inline-flex cursor-pointer items-center justify-center rounded-[10px] border-[1.25px] border-[var(--color-gold-border)] bg-transparent px-[1.45vw] py-[0.95vh] text-[clamp(13px,0.98vw,17px)] font-medium leading-none tracking-[0.015em] text-[var(--color-ivory)] lg:min-w-[5.9vw] lg:min-h-[38px] lg:h-[4.6vh] lg:max-h-[48px]"
          >
            Login
          </motion.button>
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onOpenAuth('signup')}
            className="signup-glow inline-flex cursor-pointer items-center justify-center rounded-[10px] border-[1.25px] border-transparent bg-[var(--color-gold-champagne)] px-[1.45vw] py-[0.95vh] text-[clamp(13px,0.98vw,17px)] font-medium leading-none tracking-[0.015em] text-[var(--color-btn-ink)] lg:min-w-[7vw] lg:min-h-[38px] lg:h-[4.6vh] lg:max-h-[48px]"
          >
            Sign Up
          </motion.button>
        </motion.div>

        {/* Tablet & Mobile Menu Controls */}
        <div className="flex items-center gap-2.5 pt-2 lg:hidden">
          <button
            type="button"
            onClick={() => onOpenAuth('login')}
            className="hidden sm:inline-flex cursor-pointer items-center justify-center rounded-lg border border-[var(--color-gold-border)] px-3.5 py-1.5 text-[13px] font-medium text-[var(--color-ivory)] transition-colors hover:bg-[#f8d47c]/10"
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => onOpenAuth('signup')}
            className="hidden sm:inline-flex cursor-pointer items-center justify-center rounded-lg bg-[var(--color-gold-champagne)] px-3.5 py-1.5 text-[13px] font-medium text-[var(--color-btn-ink)] transition-colors hover:bg-[var(--color-gold-champagne-hover)]"
          >
            Sign Up
          </button>
          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-[var(--color-gold-border)]/70 bg-[#1c0a02]/65 text-[var(--color-ivory)] backdrop-blur-sm transition-colors hover:border-[var(--color-gold-champagne)]"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Slide-Down Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="mx-5 mt-3 rounded-2xl border border-[#ead098]/35 bg-[#1b0902]/94 p-5 shadow-[0_24px_60px_rgba(0,0,0,0.72)] backdrop-blur-xl sm:mx-8 lg:hidden"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {navLinks.map((item) => {
                const isActive = activeNav === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleLinkClick(item.key, false)}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-3 text-left text-base font-medium transition-colors ${
                      isActive
                        ? 'bg-[#f8d47c]/10 text-[var(--color-gold-active)]'
                        : 'text-[var(--color-ivory)] hover:bg-white/5'
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.hasDropdown && <ChevronDown className="h-4 w-4 opacity-80" />}
                  </button>
                );
              })}
            </nav>

            <div className="mt-4 flex gap-3 border-t border-[#ead098]/20 pt-4 sm:hidden">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth('login');
                }}
                className="flex-1 cursor-pointer rounded-lg border border-[var(--color-gold-border)] py-2.5 text-sm font-medium text-[var(--color-ivory)] transition-colors hover:bg-[#f8d47c]/10"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth('signup');
                }}
                className="flex-1 cursor-pointer rounded-lg bg-[var(--color-gold-champagne)] py-2.5 text-sm font-medium text-[var(--color-btn-ink)] transition-colors hover:bg-[var(--color-gold-champagne-hover)]"
              >
                Sign Up
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
