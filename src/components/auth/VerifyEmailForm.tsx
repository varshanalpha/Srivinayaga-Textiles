import {
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Loader2, Mail, RotateCw } from 'lucide-react';
import {
  resendSignupOtp,
  savePendingVerificationEmail,
  verifyEmailOtp,
} from '../../lib/auth';

const OTP_LENGTH = 6;
const RESEND_COOLDOWN_SECONDS = 60;

interface VerifyEmailFormProps {
  initialEmail: string;
  onVerified: () => void;
  onBackToLogin: () => void;
  onBackToSignup: () => void;
}

export function VerifyEmailForm({
  initialEmail,
  onVerified,
  onBackToLogin,
  onBackToSignup,
}: VerifyEmailFormProps) {
  const [email, setEmail] = useState(initialEmail);
  const [digits, setDigits] = useState<string[]>(() => Array(OTP_LENGTH).fill(''));
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(initialEmail ? RESEND_COOLDOWN_SECONDS : 0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  // Sync email if passed asynchronously
  useEffect(() => {
    if (initialEmail && !email) {
      setEmail(initialEmail);
    }
  }, [initialEmail, email]);

  // Autofocus first OTP box when email is already present
  useEffect(() => {
    if (initialEmail) {
      const id = window.setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 280);
      return () => window.clearTimeout(id);
    }
  }, [initialEmail]);

  // 60-second resend countdown timer
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = window.setInterval(() => {
      setCountdown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [countdown]);

  const code = digits.join('');
  const isComplete = code.length === OTP_LENGTH;

  const focusIndex = (index: number) => {
    const clamped = Math.max(0, Math.min(OTP_LENGTH - 1, index));
    inputRefs.current[clamped]?.focus();
    inputRefs.current[clamped]?.select();
  };

  const handleDigitChange = (index: number, rawValue: string) => {
    const numeric = rawValue.replace(/\D/g, '');
    if (errorMsg) setErrorMsg(null);
    if (successMsg) setSuccessMsg(null);

    if (!numeric) {
      setDigits((prev) => {
        const next = [...prev];
        next[index] = '';
        return next;
      });
      return;
    }

    // Handle multi-digit typing / mobile autofill into a single input
    if (numeric.length > 1) {
      const chars = numeric.slice(0, OTP_LENGTH).split('');
      setDigits((prev) => {
        const next = [...prev];
        chars.forEach((ch, offset) => {
          const target = index + offset;
          if (target < OTP_LENGTH) next[target] = ch;
        });
        return next;
      });
      focusIndex(Math.min(OTP_LENGTH - 1, index + chars.length));
      return;
    }

    setDigits((prev) => {
      const next = [...prev];
      next[index] = numeric;
      return next;
    });

    if (index < OTP_LENGTH - 1) {
      focusIndex(index + 1);
    }
  };

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace') {
      event.preventDefault();
      if (digits[index]) {
        setDigits((prev) => {
          const next = [...prev];
          next[index] = '';
          return next;
        });
      } else if (index > 0) {
        setDigits((prev) => {
          const next = [...prev];
          next[index - 1] = '';
          return next;
        });
        focusIndex(index - 1);
      }
      if (errorMsg) setErrorMsg(null);
      return;
    }
    if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault();
      focusIndex(index - 1);
    } else if (event.key === 'ArrowRight' && index < OTP_LENGTH - 1) {
      event.preventDefault();
      focusIndex(index + 1);
    }
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (!pasted) return;

    const next = Array(OTP_LENGTH).fill('');
    pasted.split('').forEach((ch, idx) => {
      next[idx] = ch;
    });
    setDigits(next);
    if (errorMsg) setErrorMsg(null);
    if (successMsg) setSuccessMsg(null);
    focusIndex(Math.min(OTP_LENGTH - 1, pasted.length - 1));
  };

  const handleVerify = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;

    if (!isComplete) {
      setErrorMsg('Please enter all 6 digits of your verification code.');
      setShakeKey((k) => k + 1);
      const firstEmpty = digits.findIndex((d) => !d);
      focusIndex(firstEmpty === -1 ? 0 : firstEmpty);
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    savePendingVerificationEmail(email);
    const result = await verifyEmailOtp(email, code);
    setSubmitting(false);

    if (!result.ok) {
      setErrorMsg(result.message || 'Invalid or expired verification code.');
      setShakeKey((k) => k + 1);
      return;
    }

    setSuccessMsg(result.message || 'Account created & verified successfully!');
    window.setTimeout(onVerified, 750);
  };

  const handleResend = async () => {
    if (resending || countdown > 0) return;

    setResending(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const result = await resendSignupOtp(email);
    setResending(false);

    if (!result.ok) {
      setErrorMsg(result.message || 'Unable to resend code right now.');
      return;
    }

    setDigits(Array(OTP_LENGTH).fill(''));
    setCountdown(RESEND_COOLDOWN_SECONDS);
    setSuccessMsg(result.message || 'A new verification code has been sent.');
    focusIndex(0);
  };

  return (
    <form onSubmit={handleVerify} noValidate className="space-y-4">
      {/* Show destination email pill, or allow editing if landed directly on /verify-email */}
      {initialEmail ? (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-[#e3c992]/75 bg-[#fcf8f1] px-4 py-2.5 text-[13.5px] text-[#3a2016]">
          <Mail className="h-4 w-4 shrink-0 text-[#5c0d18]" strokeWidth={1.8} />
          <span className="truncate font-medium">{email}</span>
        </div>
      ) : (
        <div className="relative">
          <label htmlFor="verify-email-input" className="sr-only">
            Email Address
          </label>
          <Mail
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#5c0d18]"
            strokeWidth={1.75}
          />
          <input
            id="verify-email-input"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
            placeholder="Email address you signed up with"
            className="h-[48px] w-full rounded-[11px] border border-[#d4c4b0] bg-[#fcf8f1]/90 pl-12 pr-4 text-[14.5px] text-[#240a05] placeholder:text-[#4e382e]/80 transition-all duration-200 focus:border-[#8a1a28] focus:bg-[#fffdf8] focus:outline-none focus:ring-2 focus:ring-[#d9ae62]/30"
          />
        </div>
      )}

      {/* Six Individual Rounded OTP Input Boxes */}
      <motion.div
        key={shakeKey}
        animate={shakeKey > 0 ? { x: [0, -7, 7, -5, 5, -2, 0] } : undefined}
        transition={{ duration: 0.36 }}
        className="flex items-center justify-between gap-2 pt-1 sm:gap-2.5"
        role="group"
        aria-label="6-digit email verification code"
      >
        {digits.map((digit, idx) => (
          <input
            key={idx}
            ref={(el) => {
              inputRefs.current[idx] = el;
            }}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={OTP_LENGTH}
            autoComplete={idx === 0 ? 'one-time-code' : 'off'}
            aria-label={`Digit ${idx + 1} of ${OTP_LENGTH}`}
            value={digit}
            onChange={(e) => handleDigitChange(idx, e.target.value)}
            onKeyDown={(e) => handleKeyDown(idx, e)}
            onPaste={handlePaste}
            className={`h-[52px] w-full max-w-[60px] rounded-[12px] border text-center font-serif text-[22px] font-semibold tabular-nums transition-all duration-200 focus:outline-none focus:ring-2 sm:h-[58px] sm:text-[24px] ${
              errorMsg
                ? 'border-[#a42836] bg-[#fdf3f3] text-[#6c0f1a] focus:border-[#8a1a28] focus:ring-[#a42836]/25'
                : digit
                  ? 'border-[#c8963e] bg-[#fffcf5] text-[#240a05] shadow-[0_4px_14px_rgba(200,150,62,0.14)] focus:border-[#8a1a28] focus:ring-[#d9ae62]/35'
                  : 'border-[#d4c4b0] bg-[#fcf8f1]/90 text-[#240a05] focus:border-[#8a1a28] focus:bg-[#fffdf8] focus:ring-[#d9ae62]/35'
            }`}
          />
        ))}
      </motion.div>

      {/* Inline Feedback */}
      <AnimatePresence mode="wait">
        {errorMsg && (
          <motion.p
            key="otp-error"
            role="alert"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="rounded-lg border border-[#a42836]/30 bg-[#f6dfe0] px-3.5 py-2.5 text-center text-[13px] leading-snug text-[#6c0f1a]"
          >
            {errorMsg}
          </motion.p>
        )}
        {successMsg && (
          <motion.p
            key="otp-success"
            role="status"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="rounded-lg border border-[#3d7b52]/30 bg-[#e5f1e7] px-3.5 py-2.5 text-center text-[13px] leading-snug text-[#1f5432]"
          >
            {successMsg}
          </motion.p>
        )}
      </AnimatePresence>

      {/* Primary Burgundy Verify Account Button */}
      <motion.button
        type="submit"
        disabled={submitting}
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.99 }}
        className="group mt-1 flex h-[52px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-[12px] bg-[#5b0711] text-[16px] font-semibold tracking-[0.015em] text-[#f9efd8] shadow-[0_10px_24px_rgba(91,7,17,0.28)] transition-all duration-300 hover:bg-[#6e0b17] hover:shadow-[0_12px_28px_rgba(91,7,17,0.34),0_0_20px_rgba(232,191,104,0.35)] disabled:cursor-not-allowed disabled:opacity-70"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4.5 w-4.5 animate-spin text-[#f2cb72]" />
            <span>Verifying…</span>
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

      {/* Resend Code with 60s Countdown */}
      <div className="pt-1 text-center text-[13.5px] text-[#2e1c16]">
        <span>Didn’t receive the code? </span>
        <button
          type="button"
          disabled={countdown > 0 || resending}
          onClick={handleResend}
          className="inline-flex cursor-pointer items-center gap-1 font-semibold text-[#5b0711] underline decoration-[#5b0711]/70 underline-offset-[4px] transition-colors hover:text-[#861321] disabled:cursor-not-allowed disabled:text-[#7c695e] disabled:no-underline"
        >
          {resending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          {!resending && countdown === 0 && <RotateCw className="h-3.5 w-3.5" />}
          <span>
            {resending
              ? 'Sending…'
              : countdown > 0
                ? `Resend Code in ${countdown}s`
                : 'Resend Code'}
          </span>
        </button>
      </div>

      {/* Navigation Back Links */}
      <div className="flex items-center justify-between border-t border-[#e0cfa9]/70 pt-3.5 text-[12.5px] text-[#4e382e]">
        <button
          type="button"
          onClick={onBackToSignup}
          className="cursor-pointer transition-colors hover:text-[#5b0711] hover:underline underline-offset-4"
        >
          Use a different email
        </button>
        <button
          type="button"
          onClick={onBackToLogin}
          className="inline-flex cursor-pointer items-center gap-1 font-semibold text-[#5b0711] transition-colors hover:text-[#861321]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Sign In</span>
        </button>
      </div>
    </form>
  );
}
