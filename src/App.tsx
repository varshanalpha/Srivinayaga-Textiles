import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ArrowRight, Loader2, LogOut } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { HeroSection } from './components/HeroSection';
import { type NavKey } from './components/Navbar';
import { PreviewModal, type ModalState } from './components/PreviewModal';
import { ShopPage } from './components/ShopPage';
import { AuthShell } from './components/auth/AuthShell';
import { LoginForm } from './components/auth/LoginForm';
import { SignupForm } from './components/auth/SignupForm';
import { VerifyEmailForm } from './components/auth/VerifyEmailForm';
import { ForgotPasswordForm, ResetPasswordForm } from './components/auth/ForgotPasswordForm';
import {
  enforceRememberMePolicy,
  getPendingVerificationEmail,
  isUserEmailVerified,
  savePendingVerificationEmail,
  signOutUser,
} from './lib/auth';
import { supabase, isSupabaseConfigured } from './lib/supabase';

type AppRoute =
  | '/'
  | '/login'
  | '/signup'
  | '/verify-email'
  | '/forgot-password'
  | '/reset-password'
  | '/shop';

function resolveRoute(pathname: string, hash: string): AppRoute {
  if (hash.includes('type=recovery') || pathname === '/reset-password') {
    return '/reset-password';
  }
  if (pathname === '/login') return '/login';
  if (pathname === '/signup') return '/signup';
  if (pathname === '/verify-email') return '/verify-email';
  if (pathname === '/forgot-password') return '/forgot-password';
  if (pathname === '/shop') return '/shop';
  return '/';
}

export function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    resolveRoute(window.location.pathname, window.location.hash)
  );
  const [activeNav, setActiveNav] = useState<NavKey>('home');
  const [infoModal, setInfoModal] = useState<ModalState>(null);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);
  const [pendingEmail, setPendingEmail] = useState<string>(() => getPendingVerificationEmail());
  const [signingOut, setSigningOut] = useState(false);

  const navigate = useCallback((nextRoute: AppRoute, replace = false) => {
    setRoute(nextRoute);
    if (window.location.pathname !== nextRoute) {
      if (replace) {
        window.history.replaceState({}, '', nextRoute);
      } else {
        window.history.pushState({}, '', nextRoute);
      }
    }
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setRoute(resolveRoute(window.location.pathname, window.location.hash));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    enforceRememberMePolicy();

    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setAuthReady(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      setAuthReady(true);
      if (event === 'PASSWORD_RECOVERY') {
        navigate('/reset-password', true);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [navigate]);

  // Protect /shop: unauthenticated -> /login; unverified email -> /verify-email
  useEffect(() => {
    if (!authReady || route !== '/shop') return;
    if (!user) {
      navigate('/login', true);
    } else if (!isUserEmailVerified(user)) {
      if (user.email) {
        savePendingVerificationEmail(user.email);
        setPendingEmail(user.email);
      }
      navigate('/verify-email', true);
    }
  }, [authReady, route, user, navigate]);

  const handleSelectNav = (nav: NavKey) => {
    setActiveNav(nav);
    if (nav === 'about' || nav === 'contact') {
      setInfoModal({ type: nav });
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOutUser();
    setSigningOut(false);
    setPendingEmail('');
    navigate('/');
  };

  const goToVerifyEmail = (email: string) => {
    savePendingVerificationEmail(email);
    setPendingEmail(email);
    navigate('/verify-email');
  };

  // Dedicated authenticated shopping view (only rendered for verified signed-in users)
  if (route === '/shop') {
    if (!authReady || !user || !isUserEmailVerified(user)) {
      return (
        <div className="flex min-h-screen w-full items-center justify-center bg-[var(--color-obsidian)] text-[#f8d47c]">
          <Loader2 className="h-7 w-7 animate-spin" />
        </div>
      );
    }
    return (
      <MotionConfig reducedMotion="user">
        <ShopPage
          user={user}
          signingOut={signingOut}
          onBackHome={() => navigate('/')}
          onSignOut={handleSignOut}
        />
      </MotionConfig>
    );
  }

  const isAuthOpen = route !== '/';
  const isVerifiedUser = Boolean(user && isUserEmailVerified(user));
  const displayName =
    (typeof user?.user_metadata?.full_name === 'string' && user.user_metadata.full_name.trim()) ||
    'Valued Patron';

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative min-h-screen w-full overflow-x-hidden bg-[var(--color-obsidian)]">
        {/* Actual live Sri Vinayaga Textiles landing page — remains behind auth card with smooth blur */}
        <div
          aria-hidden={isAuthOpen}
          className={`transition-[filter] duration-300 ${isAuthOpen ? 'pointer-events-none select-none' : ''}`}
        >
          <HeroSection
            activeNav={activeNav}
            onSelectNav={handleSelectNav}
            onOpenAuth={(mode) => navigate(mode === 'login' ? '/login' : '/signup')}
            onExploreClick={() => navigate(isVerifiedUser ? '/shop' : '/login')}
          />
        </div>

        {/* Dedicated /login, /signup, /verify-email, /forgot-password, /reset-password views */}
        <AnimatePresence mode="wait">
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
              {isVerifiedUser && user ? (
                <div className="space-y-5 text-center">
                  <div className="rounded-xl border border-[#e3c992]/70 bg-[#fcf8f1] px-4 py-4">
                    <p className="font-serif text-xl font-semibold text-[#240a05]">{displayName}</p>
                    <p className="mt-1 text-sm text-[#4e382e]">{user.email}</p>
                  </div>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <motion.button
                      type="button"
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => navigate('/shop')}
                      className="group flex h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#5b0711] text-[15px] font-semibold text-[#f9efd8] transition-all hover:bg-[#6e0b17]"
                    >
                      <span>Enter Boutique</span>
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
                  onSuccess={() => navigate('/shop')}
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
              {isVerifiedUser && user ? (
                <div className="space-y-5 text-center">
                  <div className="rounded-xl border border-[#e3c992]/70 bg-[#fcf8f1] px-4 py-4">
                    <p className="font-serif text-xl font-semibold text-[#240a05]">{displayName}</p>
                    <p className="mt-1 text-sm text-[#4e382e]">{user.email}</p>
                  </div>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => navigate('/shop')}
                      className="flex h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#5b0711] text-[15px] font-semibold text-[#f9efd8] transition-all hover:bg-[#6e0b17]"
                    >
                      <span>Enter Boutique</span>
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
                      // Even if Supabase auto-confirms when email confirmation is toggled off, honor verification UI or enter shop
                      navigate('/shop');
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
                onVerified={() => navigate('/shop', true)}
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

        {/* Info modal for About / Contact links */}
        <PreviewModal modal={infoModal} onClose={() => setInfoModal(null)} />
      </main>
    </MotionConfig>
  );
}

export default App;
