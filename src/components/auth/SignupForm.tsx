import { useMemo, useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Eye, EyeOff, Loader2, Lock, Mail, Phone, User } from 'lucide-react';
import { evaluatePasswordStrength, signUpWithDetails } from '../../lib/auth';

interface SignupFormProps {
  onSuccess: (email: string, needsEmailConfirmation: boolean) => void;
  onSwitchToLogin: () => void;
}

export function SignupForm({ onSuccess, onSwitchToLogin }: SignupFormProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const strength = useMemo(() => evaluatePasswordStrength(password), [password]);

  const segmentColor = (index: number) => {
    if (index >= strength.score) return 'bg-[#cfc9c1]';
    if (strength.level === 'weak') return 'bg-[#9b1b27]';
    if (strength.level === 'medium') return 'bg-[#630b16]';
    return 'bg-[#2e7446]';
  };

  const labelColor =
    strength.level === 'weak'
      ? 'text-[#9b1b27]'
      : strength.level === 'medium'
        ? 'text-[#b57b16]'
        : strength.level === 'strong'
          ? 'text-[#286b3f]'
          : 'text-[#6e5d52]';

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const result = await signUpWithDetails({
      fullName,
      email,
      mobileNumber,
      password,
      confirmPassword,
    });

    setSubmitting(false);

    if (!result.ok) {
      setErrorMsg(result.message || 'Unable to create your account.');
      return;
    }

    setSuccessMsg(result.message || 'Verification code sent! Redirecting to verify your email…');
    const signupEmail = result.email || email.trim();
    setPassword('');
    setConfirmPassword('');

    window.setTimeout(() => onSuccess(signupEmail, Boolean(result.needsEmailConfirmation)), 400);
  };

  const inputBase =
    'h-[45px] w-full rounded-[10px] border border-[#d4c4b0] bg-[#fcf8f1]/90 pl-11 pr-4 text-[14.5px] text-[#240a05] placeholder:text-[#4e382e]/80 transition-all duration-200 focus:border-[#8a1a28] focus:bg-[#fffdf8] focus:outline-none focus:ring-2 focus:ring-[#d9ae62]/30';

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-3">
      {/* 1. Full Name */}
      <div className="relative">
        <label htmlFor="signup-name" className="sr-only">
          Full Name
        </label>
        <User
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-[#5c0d18]"
          strokeWidth={1.75}
        />
        <input
          id="signup-name"
          type="text"
          required
          autoComplete="name"
          value={fullName}
          onChange={(e) => {
            setFullName(e.target.value);
            if (errorMsg) setErrorMsg(null);
          }}
          placeholder="Full Name"
          className={inputBase}
        />
      </div>

      {/* 2. Email Address */}
      <div className="relative">
        <label htmlFor="signup-email" className="sr-only">
          Email Address
        </label>
        <Mail
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-[#5c0d18]"
          strokeWidth={1.75}
        />
        <input
          id="signup-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errorMsg) setErrorMsg(null);
          }}
          placeholder="Email Address"
          className={inputBase}
        />
      </div>

      {/* 3. Mobile Number */}
      <div className="relative">
        <label htmlFor="signup-mobile" className="sr-only">
          Mobile Number
        </label>
        <Phone
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-[#5c0d18]"
          strokeWidth={1.75}
        />
        <input
          id="signup-mobile"
          type="tel"
          required
          autoComplete="tel"
          value={mobileNumber}
          onChange={(e) => {
            setMobileNumber(e.target.value);
            if (errorMsg) setErrorMsg(null);
          }}
          placeholder="Mobile Number"
          className={inputBase}
        />
      </div>

      {/* 4. Password */}
      <div className="relative">
        <label htmlFor="signup-password" className="sr-only">
          Password
        </label>
        <Lock
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-[#5c0d18]"
          strokeWidth={1.75}
        />
        <input
          id="signup-password"
          type={showPassword ? 'text' : 'password'}
          required
          minLength={8}
          autoComplete="new-password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errorMsg) setErrorMsg(null);
          }}
          placeholder="Password"
          className={`${inputBase} pr-11`}
        />
        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          className="absolute right-3 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#2f1d17]/80 transition-colors hover:bg-[#5c0d18]/8 hover:text-[#5c0d18]"
        >
          {showPassword ? (
            <Eye className="h-[17px] w-[17px]" strokeWidth={1.8} />
          ) : (
            <EyeOff className="h-[17px] w-[17px]" strokeWidth={1.8} />
          )}
        </button>
      </div>

      {/* Dynamic Password Strength Indicator */}
      <div className="flex items-center justify-between gap-3 px-0.5 py-0.5">
        <div className="flex flex-1 items-center gap-1.5" aria-hidden="true">
          {[0, 1, 2, 3].map((idx) => (
            <span
              key={idx}
              className={`h-[4px] flex-1 rounded-full transition-colors duration-300 ${segmentColor(idx)}`}
            />
          ))}
        </div>
        <p className="shrink-0 text-[11.5px] font-medium text-[#2c1913]">
          Password Strength:{' '}
          <span className={`font-semibold transition-colors duration-250 ${labelColor}`}>
            {strength.label || '—'}
          </span>
        </p>
      </div>

      {/* 5. Confirm Password */}
      <div className="relative">
        <label htmlFor="signup-confirm-password" className="sr-only">
          Confirm Password
        </label>
        <Lock
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-[#5c0d18]"
          strokeWidth={1.75}
        />
        <input
          id="signup-confirm-password"
          type={showConfirmPassword ? 'text' : 'password'}
          required
          minLength={8}
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            if (errorMsg) setErrorMsg(null);
          }}
          placeholder="Confirm Password"
          className={`${inputBase} pr-11`}
        />
        <button
          type="button"
          onClick={() => setShowConfirmPassword((prev) => !prev)}
          aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
          className="absolute right-3 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#2f1d17]/80 transition-colors hover:bg-[#5c0d18]/8 hover:text-[#5c0d18]"
        >
          {showConfirmPassword ? (
            <Eye className="h-[17px] w-[17px]" strokeWidth={1.8} />
          ) : (
            <EyeOff className="h-[17px] w-[17px]" strokeWidth={1.8} />
          )}
        </button>
      </div>

      {/* Inline Feedback */}
      <AnimatePresence mode="wait">
        {errorMsg && (
          <motion.p
            key="signup-error"
            role="alert"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="rounded-lg border border-[#a42836]/30 bg-[#f6dfe0] px-3.5 py-2 text-[12.5px] leading-snug text-[#6c0f1a]"
          >
            {errorMsg}
          </motion.p>
        )}
        {successMsg && (
          <motion.p
            key="signup-success"
            role="status"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="rounded-lg border border-[#3d7b52]/30 bg-[#e5f1e7] px-3.5 py-2 text-[12.5px] leading-snug text-[#1f5432]"
          >
            {successMsg}
          </motion.p>
        )}
      </AnimatePresence>

      {/* Primary Burgundy Create Account Button */}
      <motion.button
        type="submit"
        disabled={submitting}
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.99 }}
        className="group mt-1.5 flex h-[48px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-[12px] bg-[#5b0711] text-[15.5px] font-semibold tracking-[0.015em] text-[#f9efd8] shadow-[0_10px_24px_rgba(91,7,17,0.28)] transition-all duration-300 hover:bg-[#6e0b17] hover:shadow-[0_12px_28px_rgba(91,7,17,0.34),0_0_20px_rgba(232,191,104,0.35)] disabled:cursor-not-allowed disabled:opacity-70"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4.5 w-4.5 animate-spin text-[#f2cb72]" />
            <span>Sending Code…</span>
          </>
        ) : (
          <>
            <span>Verify Account</span>
            <ArrowRight
              aria-hidden="true"
              className="h-[18px] w-[18px] text-[#f2cb72] transition-transform duration-250 group-hover:translate-x-1"
            />
          </>
        )}
      </motion.button>

      {/* Footer Switch Link */}
      <p className="pt-1 text-center text-[13.5px] text-[#2e1c16]">
        Already have an account?{' '}
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="cursor-pointer font-semibold text-[#5b0711] underline decoration-[#5b0711]/75 underline-offset-[4px] transition-colors hover:text-[#861321]"
        >
          Sign In
        </button>
      </p>
    </form>
  );
}
