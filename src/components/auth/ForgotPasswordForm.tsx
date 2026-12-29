import { useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';
import { sendPasswordResetEmail, updateUserPassword } from '../../lib/auth';

interface ForgotPasswordFormProps {
  onBackToLogin: () => void;
}

export function ForgotPasswordForm({ onBackToLogin }: ForgotPasswordFormProps) {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const result = await sendPasswordResetEmail(email);
    setSubmitting(false);

    if (!result.ok) {
      setErrorMsg(result.message || 'Unable to send reset email.');
      return;
    }

    setSuccessMsg(result.message || 'Reset link sent to your email.');
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="relative">
        <label htmlFor="forgot-email" className="sr-only">
          Registered Email Address
        </label>
        <Mail
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#5c0d18]"
          strokeWidth={1.75}
        />
        <input
          id="forgot-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errorMsg) setErrorMsg(null);
          }}
          placeholder="Registered Email Address"
          className="h-[50px] w-full rounded-[11px] border border-[#d4c4b0] bg-[#fcf8f1]/90 pl-12 pr-4 text-[15px] text-[#240a05] placeholder:text-[#4e382e]/80 transition-all duration-200 focus:border-[#8a1a28] focus:bg-[#fffdf8] focus:outline-none focus:ring-2 focus:ring-[#d9ae62]/30"
        />
      </div>

      <AnimatePresence mode="wait">
        {errorMsg && (
          <motion.p
            key="forgot-error"
            role="alert"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="rounded-lg border border-[#a42836]/30 bg-[#f6dfe0] px-3.5 py-2.5 text-[13px] leading-snug text-[#6c0f1a]"
          >
            {errorMsg}
          </motion.p>
        )}
        {successMsg && (
          <motion.p
            key="forgot-success"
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

      <motion.button
        type="submit"
        disabled={submitting}
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.99 }}
        className="group flex h-[50px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-[12px] bg-[#5b0711] text-[15.5px] font-semibold text-[#f9efd8] shadow-[0_10px_24px_rgba(91,7,17,0.28)] transition-all duration-300 hover:bg-[#6e0b17] hover:shadow-[0_12px_28px_rgba(91,7,17,0.34),0_0_20px_rgba(232,191,104,0.35)] disabled:cursor-not-allowed disabled:opacity-70"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4.5 w-4.5 animate-spin text-[#f2cb72]" />
            <span>Sending Link…</span>
          </>
        ) : (
          <>
            <span>Send Reset Link</span>
            <ArrowRight
              aria-hidden="true"
              className="h-[18px] w-[18px] text-[#f2cb72] transition-transform duration-250 group-hover:translate-x-1"
            />
          </>
        )}
      </motion.button>

      <div className="pt-1 text-center">
        <button
          type="button"
          onClick={onBackToLogin}
          className="inline-flex cursor-pointer items-center gap-1.5 text-[13.5px] font-semibold text-[#5b0711] transition-colors hover:text-[#861321]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Sign In</span>
        </button>
      </div>
    </form>
  );
}

interface ResetPasswordFormProps {
  onSuccess: () => void;
}

export function ResetPasswordForm({ onSuccess }: ResetPasswordFormProps) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const result = await updateUserPassword(password, confirmPassword);
    setSubmitting(false);

    if (!result.ok) {
      setErrorMsg(result.message || 'Unable to update password.');
      return;
    }

    setSuccessMsg(result.message || 'Password updated.');
    setPassword('');
    setConfirmPassword('');
    window.setTimeout(onSuccess, 1000);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="relative">
        <label htmlFor="reset-password" className="sr-only">
          New Password
        </label>
        <Lock
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#5c0d18]"
          strokeWidth={1.75}
        />
        <input
          id="reset-password"
          type={showPassword ? 'text' : 'password'}
          required
          minLength={8}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="New Password"
          className="h-[50px] w-full rounded-[11px] border border-[#d4c4b0] bg-[#fcf8f1]/90 pl-12 pr-12 text-[15px] text-[#240a05] placeholder:text-[#4e382e]/80 focus:border-[#8a1a28] focus:outline-none focus:ring-2 focus:ring-[#d9ae62]/30"
        />
        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          className="absolute right-3.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#2f1d17]/80 hover:bg-[#5c0d18]/8 hover:text-[#5c0d18]"
        >
          {showPassword ? <Eye className="h-[18px] w-[18px]" /> : <EyeOff className="h-[18px] w-[18px]" />}
        </button>
      </div>

      <div className="relative">
        <label htmlFor="reset-confirm" className="sr-only">
          Confirm New Password
        </label>
        <Lock
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#5c0d18]"
          strokeWidth={1.75}
        />
        <input
          id="reset-confirm"
          type={showPassword ? 'text' : 'password'}
          required
          minLength={8}
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Confirm New Password"
          className="h-[50px] w-full rounded-[11px] border border-[#d4c4b0] bg-[#fcf8f1]/90 pl-12 pr-4 text-[15px] text-[#240a05] placeholder:text-[#4e382e]/80 focus:border-[#8a1a28] focus:outline-none focus:ring-2 focus:ring-[#d9ae62]/30"
        />
      </div>

      {errorMsg && (
        <p role="alert" className="rounded-lg border border-[#a42836]/30 bg-[#f6dfe0] px-3.5 py-2.5 text-[13px] text-[#6c0f1a]">
          {errorMsg}
        </p>
      )}
      {successMsg && (
        <p role="status" className="rounded-lg border border-[#3d7b52]/30 bg-[#e5f1e7] px-3.5 py-2.5 text-[13px] text-[#1f5432]">
          {successMsg}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="group flex h-[50px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-[12px] bg-[#5b0711] text-[15.5px] font-semibold text-[#f9efd8] transition-all duration-300 hover:bg-[#6e0b17] disabled:opacity-70"
      >
        {submitting ? <Loader2 className="h-4.5 w-4.5 animate-spin text-[#f2cb72]" /> : null}
        <span>Update Password</span>
      </button>
    </form>
  );
}
