import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ArrowRight, Loader2, LogOut } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { HeroSection } from './components/HeroSection';
import { Navbar, type NavKey } from './components/Navbar';
import { PreviewModal, type ModalState } from './components/PreviewModal';
import { ExplorePage } from './components/explore/ExplorePage';
import { AuthShell } from './components/auth/AuthShell';
import { LoginForm } from './components/auth/LoginForm';
import { SignupForm } from './components/auth/SignupForm';
import { VerifyEmailForm } from './components/auth/VerifyEmailForm';
import { ForgotPasswordForm, ResetPasswordForm } from './components/auth/ForgotPasswordForm';
import {
  fetchUserProfileName,
  getPendingVerificationEmail,
  isUserEmailVerified,
  savePendingVerificationEmail,
  signOutUser,
} from './lib/auth';
import { smoothScrollToSection } from './lib/scroll';
import { supabase, isSupabaseConfigured } from './lib/supabase';

type AppRoute =
  | '/'
  | '/explore'
  | '/login'
  | '/signup'
  | '/verify-email'
  | '/forgot-password'
  | '/reset-password';

function resolveRoute(pathname: string, hash: string): AppRoute {
  if (hash.includes('type=recovery') || pathname === '/reset-password') {
    return '/reset-password';
  }
  if (pathname === '/explore') return '/explore';
  if (pathname === '/login') return '/login';
  if (pathname === '/signup') return '/signup';
  if (pathname === '/verify-email') return '/verify-email';
  if (pathname === '/forgot-password') return '/forgot-password';
  return '/';
}

export function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    resolveRoute(window.location.pathname, window.location.hash)
  );
  const [activeNav, setActiveNav] = useState<NavKey>(() =>
    window.location.pathname === '/explore' ? 'explore' : 'home'
  );
  const [navVariant, setNavVariant] = useState<'dark' | 'light'>(() =>
    window.location.pathname === '/explore' ? 'light' : 'dark'
  );
  const [infoModal, setInfoModal] = useState<ModalState>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profileName, setProfileName] = useState('');
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);
  const [pendingEmail, setPendingEmail] = useState<string>(() => getPendingVerificationEmail());
  const [signingOut, setSigningOut] = useState(false);

  const isProgrammaticScrollRef = useRef(false);
  const didInitialScrollRef = useRef(false);

  const navigate = useCallback((nextRoute: AppRoute, replace = false) => {
    setRoute(nextRoute);
    if (nextRoute === '/explore') setActiveNav('explore');
    if (nextRoute === '/') setActiveNav('home');
    if (window.location.pathname !== nextRoute) {
      if (replace) {
        window.history.replaceState({}, '', nextRoute);
      } else {
        window.history.pushState({}, '', nextRoute);
      }
    }
  }, []);

  const scrollToPageSection = useCallback(
    (section: 'home' | 'explore', options: { instant?: boolean } = {}) => {
      const targetRoute: AppRoute = section === 'explore' ? '/explore' : '/';
      navigate(targetRoute);
      setNavVariant(section === 'explore' ? 'light' : 'dark');
      isProgrammaticScrollRef.current = true;
      smoothScrollToSection(section, {
        instant: options.instant,
        onComplete: () => {
          isProgrammaticScrollRef.current = false;
        },
      });
      window.setTimeout(() => {
        isProgrammaticScrollRef.current = false;
      }, 1250);
    },
    [navigate]
  );

  // Jump straight to #explore if user opens /explore directly
  useEffect(() => {
    if (didInitialScrollRef.current) return;
    didInitialScrollRef.current = true;
    if (window.location.pathname === '/explore') {
      requestAnimationFrame(() => {
        smoothScrollToSection('explore', { instant: true });
      });
    }
  }, []);

  // Keep the single fixed Navbar theme, active tab, and URL perfectly synchronized with scroll position
  useEffect(() => {
    let rafId = 0;

    const updateFromScroll = () => {
      rafId = 0;
      const exploreEl = document.getElementById('explore');
      if (!exploreEl) return;

      const rect = exploreEl.getBoundingClientRect();
      // Switch navbar from dark temple theme to warm ivory theme as soon as Explore reaches the header band
      const isExploreUnderNav = rect.top <= 96;
      setNavVariant((prev) => {
        const next = isExploreUnderNav ? 'light' : 'dark';
        return prev === next ? prev : next;
      });

      if (isProgrammaticScrollRef.current) return;
      const path = window.location.pathname;
      if (path !== '/' && path !== '/explore') return;

      const isExploreActive = rect.top <= window.innerHeight * 0.45;
      const nextRoute: AppRoute = isExploreActive ? '/explore' : '/';
      setActiveNav(isExploreActive ? 'explore' : 'home');
      if (window.location.pathname !== nextRoute) {
        setRoute(nextRoute);
        window.history.replaceState({}, '', nextRoute);
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateFromScroll);
      }
    };

    updateFromScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const next = resolveRoute(window.location.pathname, window.location.hash);
      setRoute(next);
      if (next === '/explore') {
        setActiveNav('explore');
        setNavVariant('light');
        smoothScrollToSection('explore');
      } else if (next === '/') {
        setActiveNav('home');
        setNavVariant('dark');
        smoothScrollToSection('home');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Redirect legacy /shop URL cleanly back to landing page
  useEffect(() => {
    if (window.location.pathname === '/shop') {
      navigate('/', true);
    }
  }, [navigate]);

  // Single source of truth driven solely by Supabase's real auth session + public.profiles table
  useEffect(() => {
    if (!isSupabaseConfigured) return;

    let cancelled = false;

    const applyAuthenticatedUser = async (nextUser: User | null) => {
      if (cancelled) return;
      if (!nextUser) {
        setUser(null);
        setProfileName('');
        setAuthReady(true);
        return;
      }

      const name = await fetchUserProfileName(nextUser);
      if (cancelled) return;
      setUser(nextUser);
      setProfileName(name);
      setAuthReady(true);
    };

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (cancelled) return;
      if (!session) {
        await applyAuthenticatedUser(null);
        return;
      }
      const { data: userData, error } = await supabase.auth.getUser();
      if (error || !userData.user) {
        await applyAuthenticatedUser(null);
        return;
      }
      await applyAuthenticatedUser(userData.user);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        navigate('/reset-password', true);
      }
      if (event === 'SIGNED_OUT' || !session?.user) {
        void applyAuthenticatedUser(null);
        return;
      }
      void applyAuthenticatedUser(session.user);
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, [navigate]);

  const handleSelectNav = (nav: NavKey) => {
    setActiveNav(nav);
    if (nav === 'home') {
      scrollToPageSection('home');
    } else if (nav === 'explore') {
      scrollToPageSection('explore');
    } else if (nav === 'about' || nav === 'contact') {
      setInfoModal({ type: nav });
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOutUser();
    setUser(null);
    setProfileName('');
    setPendingEmail('');
    setSigningOut(false);
    scrollToPageSection('home');
  };

  const goToVerifyEmail = (email: string) => {
    savePendingVerificationEmail(email);
    setPendingEmail(email);
    navigate('/verify-email');
  };

  const isAuthOpen = route !== '/' && route !== '/explore';
  const isVerifiedUser = Boolean(user && isUserEmailVerified(user));
  const verifiedUser = isVerifiedUser ? user : null;
  const displayName = profileName || 'Patron';

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative min-h-screen w-full overflow-x-clip bg-[var(--color-obsidian)]">
        {/* ONE persistent static Navbar fixed at top while Home & Explore glide smoothly beneath */}
        <Navbar
          fixed
          dimmed={isAuthOpen}
          variant={navVariant}
          activeNav={activeNav}
          onSelectNav={handleSelectNav}
          onOpenAuth={(mode) => navigate(mode === 'login' ? '/login' : '/signup')}
          user={verifiedUser}
          profileName={displayName}
          authReady={authReady}
          signingOut={signingOut}
          onSignOut={handleSignOut}
          onExploreCollection={() => scrollToPageSection('explore')}
        />

        {/* Vertically stacked pages gliding smoothly underneath the static Navbar */}
        <div
          aria-hidden={isAuthOpen}
          className={`transition-[filter] duration-300 ${isAuthOpen ? 'pointer-events-none select-none' : ''}`}
        >
          <HeroSection
            onExploreClick={() => {
              if (isVerifiedUser) {
                scrollToPageSection('explore');
              } else {
                navigate('/login');
              }
            }}
          />

          <ExplorePage
            onSelectCollection={() => setInfoModal({ type: 'explore' })}
            onKnowMore={() => setInfoModal({ type: 'about' })}
          />
        </div>

        {/* Dedicated /login, /signup, /verify-email, /forgot-password, /reset-password overlays */}
        <AnimatePresence>
          {route === '/login' && (
            <AuthShell
              key="auth-login"
              title="Welcome Back"
              subtitle={
                isVerifiedUser
                  ? 'You are signed in to your Sri Vinayaga Textiles account.'
                  : 'Sign in to discover your favourite sarees.'
              }
              onClose={() => navigate('/')}
            >
              {verifiedUser ? (
                <div className="space-y-5 text-center">
                  <div className="rounded-xl border border-[#e3c992]/70 bg-[#fcf8f1] px-4 py-4">
                    <p className="font-serif text-xl font-semibold text-[#240a05]">{displayName}</p>
                    <p className="mt-1 text-sm text-[#4e382e]">{verifiedUser.email}</p>
                  </div>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <motion.button
                      type="button"
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => scrollToPageSection('home')}
                      className="group flex h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#5b0711] text-[15px] font-semibold text-[#f9efd8] transition-all hover:bg-[#6e0b17]"
                    >
                      <span>Back to Home</span>
                      <ArrowRight className="h-4 w-4 text-[#f2cb72] transition-transform group-hover:translate-x-1" />
                    </motion.button>
                    <button
                      type="button"
                      disabled={signingOut}
                      onClick={handleSignOut}
                      className="flex h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-[12px] border-[1.25px] border-[#5b0711]/70 bg-transparent text-[15px] font-semibold text-[#5b0711] transition-colors hover:bg-[#5b0711]/8 disabled:opacity-60"
                    >
                      {signingOut ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <LogOut className="h-4 w-4" />
                      )}
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              ) : (
                <LoginForm
                  onSuccess={() => scrollToPageSection('home')}
                  onSwitchToSignup={() => navigate('/signup')}
                  onForgotPassword={() => navigate('/forgot-password')}
                  onNeedsVerification={goToVerifyEmail}
                />
              )}
            </AuthShell>
          )}

          {route === '/signup' && (
            <AuthShell
              key="auth-signup"
              compact
              title="Create Your Account"
              subtitle="Join Sri Vinayaga Textiles and explore timeless elegance."
              onClose={() => navigate('/')}
            >
              {verifiedUser ? (
                <div className="space-y-5 text-center">
                  <div className="rounded-xl border border-[#e3c992]/70 bg-[#fcf8f1] px-4 py-4">
                    <p className="font-serif text-xl font-semibold text-[#240a05]">{displayName}</p>
                    <p className="mt-1 text-sm text-[#4e382e]">{verifiedUser.email}</p>
                  </div>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => scrollToPageSection('home')}
                      className="flex h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#5b0711] text-[15px] font-semibold text-[#f9efd8] transition-all hover:bg-[#6e0b17]"
                    >
                      <span>Back to Home</span>
                      <ArrowRight className="h-4 w-4 text-[#f2cb72]" />
                    </button>
                    <button
                      type="button"
                      disabled={signingOut}
                      onClick={handleSignOut}
                      className="flex h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-[12px] border-[1.25px] border-[#5b0711]/70 text-[15px] font-semibold text-[#5b0711] transition-colors hover:bg-[#5b0711]/8 disabled:opacity-60"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              ) : (
                <SignupForm
                  onSuccess={(signupEmail, needsConfirmation) => {
                    if (needsConfirmation) {
                      goToVerifyEmail(signupEmail);
                    } else {
                      scrollToPageSection('home');
                    }
                  }}
                  onSwitchToLogin={() => navigate('/login')}
                />
              )}
            </AuthShell>
          )}

          {route === '/verify-email' && (
            <AuthShell
              key="auth-verify"
              title="Verify Your Email"
              subtitle="We've sent a 6-digit verification code to your email address."
              onClose={() => navigate('/login')}
            >
              <VerifyEmailForm
                initialEmail={pendingEmail || user?.email || ''}
                onVerified={() => scrollToPageSection('home')}
                onBackToLogin={() => navigate('/login')}
                onBackToSignup={() => navigate('/signup')}
              />
            </AuthShell>
          )}

          {route === '/forgot-password' && (
            <AuthShell
              key="auth-forgot"
              title="Reset Password"
              subtitle="Enter your registered email to receive a secure reset link."
              onClose={() => navigate('/')}
            >
              <ForgotPasswordForm onBackToLogin={() => navigate('/login')} />
            </AuthShell>
          )}

          {route === '/reset-password' && (
            <AuthShell
              key="auth-reset"
              title="Set New Password"
              subtitle="Choose a strong new password for your Sri Vinayaga Textiles account."
              onClose={() => navigate('/')}
            >
              <ResetPasswordForm onSuccess={() => navigate('/login', true)} />
            </AuthShell>
          )}
        </AnimatePresence>

        {/* Info modal for About / Contact / Collection preview */}
        <PreviewModal modal={infoModal} onClose={() => setInfoModal(null)} />
      </main>
    </MotionConfig>
  );
}

export default App;
