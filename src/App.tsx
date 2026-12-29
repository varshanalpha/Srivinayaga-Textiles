import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ArrowRight, Loader2, LogOut } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { HeroSection } from './components/HeroSection';
import { type NavKey } from './components/Navbar';
import { PreviewModal, type ModalState } from './components/PreviewModal';
import { AuthShell } from './components/auth/AuthShell';
import { LoginForm } from './components/auth/LoginForm';
import { SignupForm } from './components/auth/SignupForm';
import { ForgotPasswordForm, ResetPasswordForm } from './components/auth/ForgotPasswordForm';
import { enforceRememberMePolicy, signOutUser } from './lib/auth';
import { supabase, isSupabaseConfigured } from './lib/supabase';

type AppRoute = '/' | '/login' | '/signup' | '/forgot-password' | '/reset-password';

function resolveRoute(pathname: string, hash: string): AppRoute {
  if (hash.includes('type=recovery') || pathname === '/reset-password') {
    return '/reset-password';
  }
  if (pathname === '/login') return '/login';
  if (pathname === '/signup') return '/signup';
  if (pathname === '/forgot-password') return '/forgot-password';
  return '/';
}

export function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    resolveRoute(window.location.pathname, window.location.hash)
  );
  const [activeNav, setActiveNav] = useState<NavKey>('home');
  const [infoModal, setInfoModal] = useState<ModalState>(null);
  const [user, setUser] = useState<User | null>(null);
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
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      if (event === 'PASSWORD_RECOVERY') {
        navigate('/reset-password', true);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [navigate]);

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
    navigate('/');
  };

  const isAuthOpen = route !== '/';
  const displayName =
    (typeof user?.user_metadata?.full_name === 'string' && user.user_metadata.full_name.trim()) ||
    'Valued Patron';

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative min-h-screen w-full overflow-x-hidden bg-[var(--color-obsidian)]">
        {/* Actual live Srinivaga Textiles landing page — remains behind auth card with smooth blur */}
        <div
          aria-hidden={isAuthOpen}
          className={`transition-[filter] duration-300 ${isAuthOpen ? 'pointer-events-none select-none' : ''}`}
        >
          <HeroSection
            activeNav={activeNav}
            onSelectNav={handleSelectNav}
            onOpenAuth={(mode) => navigate(mode === 'login' ? '/login' : '/signup')}
            onExploreClick={() => setInfoModal({ type: 'explore' })}
          />
        </div>

        {/* Dedicated /login, /signup, /forgot-password, /reset-password views over blurred live landing page */}
        <AnimatePresence mode="wait">
          {route === '/login' && (
            <AuthShell
              key="auth-login"
              title={user ? 'Welcome Back' : 'Welcome Back'}
              subtitle={
                user
                  ? 'You are signed in to your Srinivaga Textiles account.'
                  : 'Sign in to discover your favourite sarees.'
              }
              onClose={() => navigate('/')}
            >
              {user ? (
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
                      onClick={() => navigate('/')}
                      className="group flex h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#5b0711] text-[15px] font-semibold text-[#f9efd8] transition-all hover:bg-[#6e0b17]"
                    >
                      <span>Explore Home</span>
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
                  onSuccess={() => navigate('/')}
                  onSwitchToSignup={() => navigate('/signup')}
                  onForgotPassword={() => navigate('/forgot-password')}
                />
              )}
            </AuthShell>
          )}

          {route === '/signup' && (
            <AuthShell
              key="auth-signup"
              compact
              title="Create Your Account"
              subtitle="Join Srinivaga Textiles and explore timeless elegance."
              onClose={() => navigate('/')}
            >
              {user ? (
                <div className="space-y-5 text-center">
                  <div className="rounded-xl border border-[#e3c992]/70 bg-[#fcf8f1] px-4 py-4">
                    <p className="font-serif text-xl font-semibold text-[#240a05]">{displayName}</p>
                    <p className="mt-1 text-sm text-[#4e382e]">{user.email}</p>
                  </div>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => navigate('/')}
                      className="flex h-[48px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#5b0711] text-[15px] font-semibold text-[#f9efd8] transition-all hover:bg-[#6e0b17]"
                    >
                      <span>Return Home</span>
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
                  onSuccess={(needsConfirmation) => {
                    if (!needsConfirmation) navigate('/');
                  }}
                  onSwitchToLogin={() => navigate('/login')}
                />
              )}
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
              subtitle="Choose a strong new password for your Srinivaga Textiles account."
              onClose={() => navigate('/')}
            >
              <ResetPasswordForm onSuccess={() => navigate('/login', true)} />
            </AuthShell>
          )}
        </AnimatePresence>

        {/* Info modal for Explore / About / Contact links */}
        <PreviewModal modal={infoModal} onClose={() => setInfoModal(null)} />
      </main>
    </MotionConfig>
  );
}

export default App;
