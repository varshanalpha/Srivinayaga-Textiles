import { useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Check, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';
import { signInWithEmail } from '../../lib/auth';

interface LoginFormProps {
  onSuccess: () => void;
  onSwitchToSignup: () => void;
  onForgotPassword: () => void;
  onNeedsVerification: (email: string) => void;
}

export function LoginForm({
  onSuccess,
  onSwitchToSignup,
  onForgotPassword,
  onNeedsVerification,
}: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setErrorMsg(null);
    setUnverifiedEmail(null);
    setSuccessMsg(null);

    const result = await signInWithEmail(email, password, rememberMe);
    setSubmitting(false);

    if (!result.ok) {
      setErrorMsg(result.message || 'Unable to sign in. Please try again.');
      if (result.needsEmailConfirmation) {
        setUnverifiedEmail(result.email || email.trim());
      }
      return;
    }

    setSuccessMsg(result.message || 'Signed in successfully.');
    setPassword('');
    window.setTimeout(onSuccess, 550);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {/* Email Address */}
      <div className="relative">
        <label htmlFor="login-email" className="sr-only">
          Email Address
        </label>
        <Mail
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#5c0d18]"
          strokeWidth={1.75}
        />
        <input
          id="login-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errorMsg) setErrorMsg(null);
          }}
          placeholder="Email Address"
          className="h-[50px] w-full rounded-[11px] border border-[#d4c4b0] bg-[#fcf8f1]/90 pl-12 pr-4 text-[15px] text-[#240a05] placeholder:text-[#4e382e]/80 transition-all duration-200 focus:border-[#8a1a28] focus:bg-[#fffdf8] focus:outline-none focus:ring-2 focus:ring-[#d9ae62]/30"
        />
      </div>

      {/* Password */}
      <div className="relative">
        <label htmlFor="login-password" className="sr-only">
          Password
        </label>
        <Lock
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#5c0d18]"
          strokeWidth={1.75}
        />
        <input
          id="login-password"
          type={showPassword ? 'text' : 'password'}
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errorMsg) setErrorMsg(null);
          }}
          placeholder="Password"
          className="h-[50px] w-full rounded-[11px] border border-[#d4c4b0] bg-[#fcf8f1]/90 pl-12 pr-12 text-[15px] text-[#240a05] placeholder:text-[#4e382e]/80 transition-all duration-200 focus:border-[#8a1a28] focus:bg-[#fffdf8] focus:outline-none focus:ring-2 focus:ring-[#d9ae62]/30"
        />
        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          className="absolute right-3.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#2f1d17]/80 transition-colors hover:bg-[#5c0d18]/8 hover:text-[#5c0d18]"
        >
          <motion.span
            key={showPassword ? 'hide' : 'show'}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.16 }}
            className="inline-flex"
          >
            {showPassword ? (
              <Eye className="h-[18px] w-[18px]" strokeWidth={1.8} />
            ) : (
              <EyeOff className="h-[18px] w-[18px]" strokeWidth={1.8} />
            )}
          </motion.span>
        </button>
      </div>

      {/* Remember me & Forgot Password */}
      <div className="flex items-center justify-between pt-1 text-[13.5px] sm:text-[14px]">
        <label className="inline-flex cursor-pointer select-none items-center gap-2.5 text-[#2c1913]">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="peer sr-only"
          />
          <span
            className={`inline-flex h-[18px] w-[18px] items-center justify-center rounded-[4px] border-[1.5px] transition-colors duration-150 ${
              rememberMe
                ? 'border-[#5b0711] bg-[#5b0711] text-[#f8df9c]'
                : 'border-[#5b0711]/85 bg-transparent'
            }`}
          >
            {rememberMe && <Check className="h-3 w-3 stroke-[3]" />}
          </span>
          <span>Remember me</span>
        </label>

        <button
          type="button"
          onClick={onForgotPassword}
          className="cursor-pointer font-semibold text-[#610b16] transition-colors hover:text-[#8c1524] hover:underline underline-offset-4"
        >
          Forgot Password?
        </button>
      </div>

      {/* Status Messages */}
      <AnimatePresence mode="wait">
        {errorMsg && (
          <motion.div
            key="login-error"
            role="alert"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="rounded-lg border border-[#a42836]/30 bg-[#f6dfe0] px-3.5 py-2.5 text-[13px] leading-snug text-[#6c0f1a]"
          >
            <p>{errorMsg}</p>
            {unverifiedEmail && (
              <button
                type="button"
                onClick={() => onNeedsVerification(unverifiedEmail)}
                className="mt-1.5 inline-flex cursor-pointer items-center gap-1 font-semibold text-[#5b0711] underline underline-offset-4 hover:text-[#861321]"
              >
                <span>Enter 6-digit verification code</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </motion.div>
        )}
        {successMsg && (
          <motion.p
            key="login-success"
            role="status"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="rounded-lg border border-[#3d7b52]/30 bg-[#e5f1e7] px-3.5 py-2.5 text-[13px] leading-snug text-[#1f5432]"
          >
            {successMsg}
          </motion.p>
        )}
      </AnimatePresence>

      {/* Primary Burgundy Sign In Button */}
      <motion.button
        type="submit"
        disabled={submitting}
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.99 }}
        className="group mt-2 flex h-[52px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-[12px] bg-[#5b0711] text-[16px] font-semibold tracking-[0.015em] text-[#f9efd8] shadow-[0_10px_24px_rgba(91,7,17,0.28)] transition-all duration-300 hover:bg-[#6e0b17] hover:shadow-[0_12px_28px_rgba(91,7,17,0.34),0_0_20px_rgba(232,191,104,0.35)] disabled:cursor-not-allowed disabled:opacity-70"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4.5 w-4.5 animate-spin text-[#f2cb72]" />
            <span>Signing In…</span>
          </>
        ) : (
          <>
            <span>Sign In</span>
            <ArrowRight
              aria-hidden="true"
              className="h-[18px] w-[18px] text-[#f2cb72] transition-transform duration-250 group-hover:translate-x-1"
            />
          </>
        )}
      </motion.button>

      {/* Footer Switch Link */}
      <p className="pt-2 text-center text-[13.5px] sm:text-[14px] text-[#2e1c16]">
        New to Sri Vinayaga Textiles?{' '}
        <button
          type="button"
          onClick={onSwitchToSignup}
          className="cursor-pointer font-semibold text-[#5b0711] underline decoration-[#5b0711]/75 underline-offset-[4px] transition-colors hover:text-[#861321]"
        >
          Create an account
        </button>
      </p>
    </form>
  );
}
