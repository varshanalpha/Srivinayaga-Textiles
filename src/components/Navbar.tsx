import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, LogOut, Menu, User as UserIcon, X } from 'lucide-react';
import type { User } from '@supabase/supabase-js';

export type NavKey = 'home' | 'explore' | 'about' | 'contact';

interface NavbarProps {
  activeNav: NavKey;
  onSelectNav: (nav: NavKey) => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  user: User | null;
  profileName: string;
  authReady: boolean;
  signingOut: boolean;
  onSignOut: () => void;
  onExploreCollection: () => void;
  variant?: 'dark' | 'light';
  /** When true, pins one persistent static navbar across Home & Explore scrolling */
  fixed?: boolean;
  /** Gently softens/blurs header when an auth overlay is open */
  dimmed?: boolean;
}

const EXPLORE_COLLECTIONS = [
  'Banarasi Sarees',
  'Lehengas',
  'Suit Sets',
  'Dupattas',
];

export function Navbar({
  activeNav,
  onSelectNav,
  onOpenAuth,
  user,
  profileName,
  authReady,
  signingOut,
  onSignOut,
  onExploreCollection,
  variant = 'dark',
  fixed = true,
  dimmed = false,
}: NavbarProps) {
  const isLight = variant === 'light';
  const [exploreOpen, setExploreOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const tabletUserMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      const target = event.target as Node;
      if (dropdownRef.current && !dropdownRef.current.contains(target)) {
        setExploreOpen(false);
      }
      const insideDesktopUser = userMenuRef.current?.contains(target);
      const insideTabletUser = tabletUserMenuRef.current?.contains(target);
      if (!insideDesktopUser && !insideTabletUser) {
        setUserMenuOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setExploreOpen(false);
        setUserMenuOpen(false);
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

  useEffect(() => {
    if (!user) setUserMenuOpen(false);
  }, [user]);

  const navLinks: Array<{ key: NavKey; label: string; hasDropdown?: boolean }> = [
    { key: 'home', label: 'Home' },
    { key: 'explore', label: 'Explore', hasDropdown: true },
    { key: 'about', label: 'About' },
    { key: 'contact', label: 'Contact' },
  ];

  const handleLinkClick = (key: NavKey, hasDropdown?: boolean) => {
    onSelectNav(key);
    if (hasDropdown && isLight) {
      setExploreOpen(false);
    } else {
      setExploreOpen(false);
      setMobileMenuOpen(false);
    }
  };

  const displayName = profileName || 'Patron';

  const navTextClass = (isActive: boolean) => {
    if (isLight) {
      return isActive
        ? 'text-[#D99B24]'
        : 'text-[#240a05] hover:text-[#9c6510]';
    }
    return isActive
      ? 'text-[var(--color-gold-active)]'
      : 'text-[var(--color-ivory)] hover:text-[#f8d986]';
  };

  return (
    <header
      className={`${
        fixed ? 'fixed inset-x-0 top-0' : 'relative'
      } z-40 w-full pointer-events-none transition-[filter,opacity] duration-300 ${
        dimmed ? 'blur-[6px] opacity-80' : ''
      }`}
    >
      {/* Subtle seamless backdrop tint when over the light Explore section */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 h-[108px] bg-gradient-to-b from-[#FFF5E9]/90 via-[#FFF5E9]/55 to-transparent transition-opacity duration-500 ease-out ${
          isLight ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Stable single layout coordinates so logo, links, and auth controls NEVER jump during scroll */}
      <div className="relative flex w-full items-start justify-between px-5 pt-3 sm:px-8 sm:pt-3.5 lg:px-0 lg:pt-0">
        {/* Top-left Official Brand Logo — untouched PNG, fixed in place */}
        <motion.a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            onSelectNav('home');
            setExploreOpen(false);
            setUserMenuOpen(false);
            setMobileMenuOpen(false);
          }}
          aria-label="Sri Vinayaga Textiles — Home"
          className="pointer-events-auto relative z-50 block shrink-0 lg:mt-[2.1vh] lg:ml-[4.9vw]"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
        >
          <img
            src="/assets/Logo.png"
            alt="Sri Vinayaga Textiles logo"
            className="block h-auto w-[108px] max-w-full select-none object-contain sm:w-[128px] lg:w-[11vw] lg:min-w-[138px] lg:max-w-[200px]"
            draggable={false}
          />
        </motion.a>

        {/* Desktop Navigation — stays strictly stationary while Home/Explore glide below */}
        <motion.nav
          aria-label="Primary navigation"
          className="pointer-events-auto hidden lg:flex items-center lg:mt-[5.2vh] lg:ml-[10.4vw] lg:mr-auto lg:gap-[3.9vw]"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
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
                    className={`nav-underline flex cursor-pointer items-center gap-[0.35vw] text-[clamp(14px,1.22vw,21px)] font-medium leading-none tracking-[0.01em] transition-colors duration-400 ease-out ${navTextClass(
                      isActive
                    )}`}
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
                        className={`absolute left-0 top-[calc(100%+16px)] min-w-[215px] rounded-xl border p-2 shadow-[0_20px_48px_rgba(24,8,2,0.22)] backdrop-blur-lg transition-colors duration-300 ${
                          isLight
                            ? 'border-[#e3c694]/80 bg-[#fff8ee]/95'
                            : 'border-[#ead098]/35 bg-[#1e0b03]/92'
                        }`}
                      >
                        {EXPLORE_COLLECTIONS.map((col) => (
                          <button
                            key={col}
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setExploreOpen(false);
                              onExploreCollection();
                            }}
                            className={`block w-full cursor-pointer rounded-lg px-3.5 py-2.5 text-left text-[13.5px] font-medium transition-colors duration-200 ${
                              isLight
                                ? 'text-[#3a120a] hover:bg-[#d99b24]/15 hover:text-[#4A1010]'
                                : 'font-normal text-[#f5ede0] hover:bg-[#f8d47c]/12 hover:text-[#f8d47c]'
                            }`}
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
                className={`nav-underline cursor-pointer text-[clamp(14px,1.22vw,21px)] font-medium leading-none tracking-[0.01em] transition-colors duration-400 ease-out ${navTextClass(
                  isActive
                )}`}
              >
                {item.label}
              </button>
            );
          })}
        </motion.nav>

        {/* Desktop Right Side — Constant min width prevents layout shift & smoothly cross-fades theme */}
        <motion.div
          className="pointer-events-auto hidden lg:flex items-center justify-end lg:mt-[3.4vh] lg:mr-[2.4vw] lg:gap-[1vw] lg:min-w-[13.9vw] lg:min-h-[38px] lg:h-[4.6vh] lg:max-h-[48px]"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
          {!authReady ? (
            <div aria-hidden="true" className="h-full w-full" />
          ) : user ? (
            <div ref={userMenuRef} className="relative">
              <motion.button
                type="button"
                aria-expanded={userMenuOpen}
                aria-haspopup="menu"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.985 }}
                className={`inline-flex h-[4.6vh] min-h-[38px] max-h-[48px] max-w-[18vw] cursor-pointer items-center gap-2 px-3.5 text-[clamp(13px,1vw,16px)] font-medium leading-none tracking-[0.015em] backdrop-blur-md transition-all duration-500 ease-out ${
                  isLight
                    ? 'rounded-full border border-[#e3c382] bg-gradient-to-b from-[#8f581d]/95 to-[#593108]/95 text-[#fff6e5] shadow-[0_8px_22px_rgba(74,36,8,0.28),inset_0_1px_0_rgba(255,232,184,0.42)] hover:from-[#a16422] hover:to-[#653809]'
                    : 'cta-glow rounded-[10px] border-[1.25px] border-[#ead098]/70 bg-[#1e0b03]/45 text-[#faf5eb] hover:border-[#f8d47c] hover:text-[#f8d47c]'
                }`}
              >
                <span
                  className={`inline-flex shrink-0 items-center justify-center rounded-full border transition-colors duration-400 ${
                    isLight
                      ? 'h-6 w-6 border-[#f5d288]/70 bg-[#f8d47c]/15 text-[#fce1a1]'
                      : 'h-6 w-6 border-[#f8d47c]/50 bg-[#f8d47c]/15 text-[#f8d47c]'
                  }`}
                >
                  <UserIcon className="h-3.5 w-3.5" strokeWidth={2} />
                </span>
                <span className="truncate">{displayName}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
                    isLight ? 'text-[#f8dc9d]' : 'text-[#f0ca72]'
                  } ${userMenuOpen ? 'rotate-180' : ''}`}
                />
              </motion.button>

              <AnimatePresence>
                {userMenuOpen && (
                  <motion.div
                    role="menu"
                    aria-label="Account menu"
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className={`absolute right-0 top-[calc(100%+12px)] min-w-[215px] overflow-hidden rounded-xl border p-2 backdrop-blur-lg transition-colors duration-300 ${
                      isLight
                        ? 'border-[#e3c694] bg-[#fff8ee]/95 shadow-[0_20px_48px_rgba(74,16,16,0.18)]'
                        : 'border-[#ead098]/40 bg-[#1d0b03]/94 shadow-[0_22px_52px_rgba(0,0,0,0.68)]'
                    }`}
                  >
                    <div
                      className={`border-b px-3 py-2.5 ${
                        isLight ? 'border-[#e8d2ac]' : 'border-[#ead098]/20'
                      }`}
                    >
                      <p
                        className={`truncate font-serif text-[15px] font-semibold ${
                          isLight ? 'text-[#4A1010]' : 'text-[#f8d47c]'
                        }`}
                      >
                        {displayName}
                      </p>
                      {user.email && (
                        <p
                          className={`mt-0.5 truncate text-[12px] ${
                            isLight ? 'text-[#5b3d2c]' : 'text-[#e6dac8]/75'
                          }`}
                        >
                          {user.email}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      role="menuitem"
                      disabled={signingOut}
                      onClick={() => {
                        setUserMenuOpen(false);
                        onSignOut();
                      }}
                      className={`mt-1.5 flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-[13.5px] font-medium transition-colors duration-200 disabled:opacity-60 ${
                        isLight
                          ? 'text-[#4A1010] hover:bg-[#4A1010]/8'
                          : 'text-[#faf5eb] hover:bg-[#f8d47c]/14 hover:text-[#f8d47c]'
                      }`}
                    >
                      <LogOut
                        className={`h-4 w-4 ${isLight ? 'text-[#8c5412]' : 'text-[#f0ca72]'}`}
                      />
                      <span>{signingOut ? 'Logging out…' : 'Logout'}</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <>
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onOpenAuth('login')}
                className={`inline-flex cursor-pointer items-center justify-center rounded-[10px] border-[1.25px] px-[1.45vw] py-[0.95vh] text-[clamp(13px,0.98vw,17px)] font-medium leading-none tracking-[0.015em] transition-all duration-400 lg:min-w-[5.9vw] lg:min-h-[38px] lg:h-[4.6vh] lg:max-h-[48px] ${
                  isLight
                    ? 'border-[#4A1010]/45 bg-transparent text-[#4A1010] hover:bg-[#4A1010]/8'
                    : 'cta-glow border-[var(--color-gold-border)] bg-transparent text-[var(--color-ivory)]'
                }`}
              >
                Login
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onOpenAuth('signup')}
                className={`inline-flex cursor-pointer items-center justify-center rounded-[10px] border-[1.25px] border-transparent px-[1.45vw] py-[0.95vh] text-[clamp(13px,0.98vw,17px)] font-medium leading-none tracking-[0.015em] transition-all duration-400 lg:min-w-[7vw] lg:min-h-[38px] lg:h-[4.6vh] lg:max-h-[48px] ${
                  isLight
                    ? 'bg-gradient-to-b from-[#8f581d] to-[#593108] text-[#fff6e5] shadow-[0_6px_18px_rgba(74,36,8,0.22)] hover:from-[#a16422] hover:to-[#653809]'
                    : 'signup-glow bg-[var(--color-gold-champagne)] text-[var(--color-btn-ink)]'
                }`}
              >
                Sign Up
              </motion.button>
            </>
          )}
        </motion.div>

        {/* Tablet & Mobile Controls */}
        <div className="pointer-events-auto flex items-center gap-2.5 pt-1.5 lg:hidden">
          {!authReady ? (
            <div aria-hidden="true" className="hidden h-8 w-[142px] sm:block" />
          ) : user ? (
            <div ref={tabletUserMenuRef} className="relative hidden sm:block">
              <button
                type="button"
                aria-expanded={userMenuOpen}
                aria-haspopup="menu"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                className={`inline-flex max-w-[190px] cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] font-medium backdrop-blur-sm transition-all duration-400 ${
                  isLight
                    ? 'border-[#e3c382] bg-gradient-to-b from-[#8f581d] to-[#593108] text-[#fff6e5]'
                    : 'border-[#ead098]/70 bg-[#1e0b03]/55 text-[#faf5eb] hover:border-[#f8d47c] hover:text-[#f8d47c]'
                }`}
              >
                <UserIcon className="h-3.5 w-3.5 shrink-0 text-[#f8d47c]" />
                <span className="truncate">{displayName}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 shrink-0 text-[#f0ca72] transition-transform duration-200 ${
                    userMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <AnimatePresence>
                {userMenuOpen && (
                  <motion.div
                    role="menu"
                    initial={{ opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.97 }}
                    transition={{ duration: 0.18 }}
                    className={`absolute right-0 top-[calc(100%+10px)] min-w-[200px] rounded-xl border p-2 shadow-[0_18px_44px_rgba(0,0,0,0.22)] backdrop-blur-lg ${
                      isLight
                        ? 'border-[#e3c694] bg-[#fff8ee]/96'
                        : 'border-[#ead098]/40 bg-[#1d0b03]/95'
                    }`}
                  >
                    <div
                      className={`border-b px-3 py-2 ${
                        isLight ? 'border-[#e8d2ac]' : 'border-[#ead098]/20'
                      }`}
                    >
                      <p
                        className={`truncate font-serif text-[14px] font-semibold ${
                          isLight ? 'text-[#4A1010]' : 'text-[#f8d47c]'
                        }`}
                      >
                        {displayName}
                      </p>
                      {user.email && (
                        <p
                          className={`mt-0.5 truncate text-[11.5px] ${
                            isLight ? 'text-[#5b3d2c]' : 'text-[#e6dac8]/75'
                          }`}
                        >
                          {user.email}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      role="menuitem"
                      disabled={signingOut}
                      onClick={() => {
                        setUserMenuOpen(false);
                        onSignOut();
                      }}
                      className={`mt-1 flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] font-medium ${
                        isLight
                          ? 'text-[#4A1010] hover:bg-[#4A1010]/8'
                          : 'text-[#faf5eb] hover:bg-[#f8d47c]/14 hover:text-[#f8d47c]'
                      }`}
                    >
                      <LogOut
                        className={`h-3.5 w-3.5 ${isLight ? 'text-[#8c5412]' : 'text-[#f0ca72]'}`}
                      />
                      <span>{signingOut ? 'Logging out…' : 'Logout'}</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className={`hidden sm:inline-flex cursor-pointer items-center justify-center rounded-lg border px-3.5 py-1.5 text-[13px] font-medium transition-all duration-400 ${
                  isLight
                    ? 'border-[#4A1010]/45 text-[#4A1010] hover:bg-[#4A1010]/8'
                    : 'border-[var(--color-gold-border)] text-[var(--color-ivory)] hover:bg-[#f8d47c]/10'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className={`hidden sm:inline-flex cursor-pointer items-center justify-center rounded-lg px-3.5 py-1.5 text-[13px] font-medium transition-all duration-400 ${
                  isLight
                    ? 'bg-[#6c3c0e] text-[#fff6e5] hover:bg-[#7d4712]'
                    : 'bg-[var(--color-gold-champagne)] text-[var(--color-btn-ink)] hover:bg-[var(--color-gold-champagne-hover)]'
                }`}
              >
                Sign Up
              </button>
            </>
          )}
          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border backdrop-blur-sm transition-all duration-400 ${
              isLight
                ? 'border-[#d99b24]/60 bg-[#fff8ee]/80 text-[#4A1010] hover:border-[#4A1010]'
                : 'border-[var(--color-gold-border)]/70 bg-[#1c0a02]/65 text-[var(--color-ivory)] hover:border-[var(--color-gold-champagne)]'
            }`}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Slide-Down Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className={`pointer-events-auto mx-5 mt-3 rounded-2xl border p-5 backdrop-blur-xl sm:mx-8 lg:hidden ${
              isLight
                ? 'border-[#e3c694] bg-[#fff8ee]/96 shadow-[0_20px_48px_rgba(74,16,16,0.16)]'
                : 'border-[#ead098]/35 bg-[#1b0902]/94 shadow-[0_24px_60px_rgba(0,0,0,0.72)]'
            }`}
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {navLinks.map((item) => {
                const isActive = activeNav === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onSelectNav(item.key);
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-3 text-left text-base font-medium transition-colors ${
                      isLight
                        ? isActive
                          ? 'bg-[#d99b24]/14 text-[#b87b12]'
                          : 'text-[#3a120a] hover:bg-[#4A1010]/6'
                        : isActive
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

            {authReady && (
              <div
                className={`mt-4 border-t pt-4 sm:hidden ${
                  isLight ? 'border-[#e8d2ac]' : 'border-[#ead098]/20'
                }`}
              >
                {user ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2.5 px-2">
                      <span
                        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${
                          isLight
                            ? 'border-[#d99b24]/60 bg-[#f6dfae] text-[#4A1010]'
                            : 'border-[#f8d47c]/50 bg-[#f8d47c]/15 text-[#f8d47c]'
                        }`}
                      >
                        <UserIcon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`truncate font-serif text-[15px] font-semibold ${
                            isLight ? 'text-[#4A1010]' : 'text-[#f8d47c]'
                          }`}
                        >
                          {displayName}
                        </p>
                        {user.email && (
                          <p
                            className={`truncate text-[12px] ${
                              isLight ? 'text-[#5b3d2c]' : 'text-[#e6dac8]/75'
                            }`}
                          >
                            {user.email}
                          </p>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={signingOut}
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onSignOut();
                      }}
                      className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border py-2.5 text-sm font-medium transition-colors ${
                        isLight
                          ? 'border-[#4A1010]/40 text-[#4A1010] hover:bg-[#4A1010]/8'
                          : 'border-[var(--color-gold-border)] text-[var(--color-ivory)] hover:bg-[#f8d47c]/12'
                      }`}
                    >
                      <LogOut
                        className={`h-4 w-4 ${isLight ? 'text-[#8c5412]' : 'text-[#f0ca72]'}`}
                      />
                      <span>{signingOut ? 'Logging out…' : 'Logout'}</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenAuth('login');
                      }}
                      className={`flex-1 cursor-pointer rounded-lg border py-2.5 text-sm font-medium transition-colors ${
                        isLight
                          ? 'border-[#4A1010]/40 text-[#4A1010] hover:bg-[#4A1010]/8'
                          : 'border-[var(--color-gold-border)] text-[var(--color-ivory)] hover:bg-[#f8d47c]/10'
                      }`}
                    >
                      Login
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenAuth('signup');
                      }}
                      className={`flex-1 cursor-pointer rounded-lg py-2.5 text-sm font-medium transition-colors ${
                        isLight
                          ? 'bg-[#6c3c0e] text-[#fff6e5] hover:bg-[#7d4712]'
                          : 'bg-[var(--color-gold-champagne)] text-[var(--color-btn-ink)] hover:bg-[var(--color-gold-champagne-hover)]'
                      }`}
                    >
                      Sign Up
                    </button>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
