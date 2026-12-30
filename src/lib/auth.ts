import type { AuthError, Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from './supabase';

const REMEMBER_KEY = 'svt_remember_me';
const SESSION_MARKER = 'svt_session_active';
const PENDING_EMAIL_KEY = 'svt_pending_verification_email';

export interface AuthResult<T = null> {
  ok: boolean;
  data?: T;
  message?: string;
  needsEmailConfirmation?: boolean;
  email?: string;
}

export type PasswordStrengthLevel = 'none' | 'weak' | 'medium' | 'strong';

export interface PasswordStrength {
  level: PasswordStrengthLevel;
  score: 0 | 1 | 2 | 3 | 4;
  label: '' | 'Weak' | 'Medium' | 'Strong';
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidMobile(mobile: string): boolean {
  const digits = mobile.replace(/\D/g, '');
  return digits.length === 10;
}

export function isUserEmailVerified(user: User | null | undefined): boolean {
  return Boolean(user?.email_confirmed_at || (user as { confirmed_at?: string } | null)?.confirmed_at);
}

export function savePendingVerificationEmail(email: string): void {
  try {
    sessionStorage.setItem(PENDING_EMAIL_KEY, email.trim());
  } catch {
    // Ignore storage access errors
  }
}

export function getPendingVerificationEmail(): string {
  try {
    return sessionStorage.getItem(PENDING_EMAIL_KEY) ?? '';
  } catch {
    return '';
  }
}

export function clearPendingVerificationEmail(): void {
  try {
    sessionStorage.removeItem(PENDING_EMAIL_KEY);
  } catch {
    // Ignore storage access errors
  }
}

export function evaluatePasswordStrength(password: string): PasswordStrength {
  if (!password) {
    return { level: 'none', score: 0, label: '' };
  }

  let points = 0;
  if (password.length >= 8) points += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) points += 1;
  if (/\d/.test(password)) points += 1;
  if (/[^A-Za-z0-9]/.test(password)) points += 1;

  if (password.length < 6 || points <= 1) {
    return { level: 'weak', score: 1, label: 'Weak' };
  }
  if (points <= 3) {
    return { level: 'medium', score: points === 2 ? 2 : 3, label: 'Medium' };
  }
  return { level: 'strong', score: 4, label: 'Strong' };
}

function formatAuthError(error: AuthError | unknown): string {
  if (!error || typeof error !== 'object') {
    return 'Something went wrong. Please try again.';
  }
  const err = error as Partial<AuthError> & { message?: string; code?: string };
  const raw = (err.message || '').toLowerCase();
  const code = (err.code || '').toLowerCase();

  if (raw.includes('invalid login credentials')) {
    return 'Incorrect email address or password. Please try again.';
  }
  if (raw.includes('email not confirmed')) {
    return 'Please verify your email address with the 6-digit code we sent before signing in.';
  }
  if (
    code === 'otp_expired' ||
    raw.includes('token has expired') ||
    raw.includes('expired')
  ) {
    return 'This verification code has expired. Please request a new code below.';
  }
  if (raw.includes('token is invalid') || raw.includes('invalid otp') || raw.includes('invalid token')) {
    return 'Incorrect verification code. Please check the 6 digits and try again.';
  }
  if (raw.includes('user already registered') || raw.includes('already exists')) {
    return 'An account with this email already exists. Try signing in instead.';
  }
  if (
    code === 'over_email_send_rate_limit' ||
    raw.includes('rate limit') ||
    raw.includes('too many requests') ||
    raw.includes('security purposes')
  ) {
    return 'Too many requests. Please wait a moment before trying again.';
  }
  if (raw.includes('password should be')) {
    return err.message || 'Password does not meet security requirements.';
  }
  return err.message || 'Unable to complete authentication. Please try again.';
}

export async function fetchUserProfileName(user: User): Promise<string> {
  try {
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', user.id)
      .single();

    if (!error && typeof profile?.full_name === 'string' && profile.full_name.trim()) {
      return profile.full_name.trim();
    }
  } catch {
    // Fall through to Supabase auth metadata / email fallback
  }

  const metaName =
    typeof user.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name.trim()
      : '';
  if (metaName) return metaName;

  if (user.email) {
    const prefix = user.email.split('@')[0]?.replace(/[._-]+/g, ' ').trim();
    if (prefix) {
      return prefix.charAt(0).toUpperCase() + prefix.slice(1);
    }
  }

  return 'Patron';
}

export function enforceRememberMePolicy(): void {
  try {
    const remember = localStorage.getItem(REMEMBER_KEY);
    const activeInTab = sessionStorage.getItem(SESSION_MARKER);
    if (remember === 'false' && !activeInTab) {
      localStorage.removeItem(REMEMBER_KEY);
      void supabase.auth.signOut();
    } else if (remember === 'false') {
      sessionStorage.setItem(SESSION_MARKER, '1');
    }
  } catch {
    // Ignore storage access errors
  }
}

export async function signInWithEmail(
  email: string,
  password: string,
  rememberMe: boolean
): Promise<AuthResult<{ user: User; session: Session }>> {
  if (!isSupabaseConfigured) {
    return { ok: false, message: 'Supabase is not configured. Check your .env file.' };
  }

  const trimmedEmail = email.trim();
  if (!isValidEmail(trimmedEmail)) {
    return { ok: false, message: 'Please enter a valid email address.' };
  }
  if (!password) {
    return { ok: false, message: 'Please enter your password.' };
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: trimmedEmail,
      password,
    });

    if (error) {
      const needsEmailConfirmation = error.message.toLowerCase().includes('email not confirmed');
      if (needsEmailConfirmation) {
        savePendingVerificationEmail(trimmedEmail);
      }
      return {
        ok: false,
        email: trimmedEmail,
        needsEmailConfirmation,
        message: formatAuthError(error),
      };
    }

    if (!isUserEmailVerified(data.user)) {
      savePendingVerificationEmail(trimmedEmail);
      return {
        ok: false,
        email: trimmedEmail,
        needsEmailConfirmation: true,
        message: 'Please verify your email address before accessing your account.',
      };
    }

    try {
      if (rememberMe) {
        localStorage.setItem(REMEMBER_KEY, 'true');
        sessionStorage.removeItem(SESSION_MARKER);
      } else {
        localStorage.setItem(REMEMBER_KEY, 'false');
        sessionStorage.setItem(SESSION_MARKER, '1');
      }
    } catch {
      // Ignore storage access errors
    }

    clearPendingVerificationEmail();
    return {
      ok: true,
      data: { user: data.user, session: data.session },
      message: 'Welcome back! Redirecting to the boutique…',
    };
  } catch (err) {
    return { ok: false, message: formatAuthError(err) };
  }
}

export interface SignupPayload {
  fullName: string;
  email: string;
  mobileNumber: string;
  password: string;
  confirmPassword: string;
}

export async function signUpWithDetails(
  payload: SignupPayload
): Promise<AuthResult<{ user: User | null; session: Session | null }>> {
  if (!isSupabaseConfigured) {
    return { ok: false, message: 'Supabase is not configured. Check your .env file.' };
  }

  const fullName = payload.fullName.trim();
  const email = payload.email.trim();
  const mobileNumber = payload.mobileNumber.trim();

  if (fullName.length < 2) {
    return { ok: false, message: 'Please enter your full name.' };
  }
  if (!isValidEmail(email)) {
    return { ok: false, message: 'Please enter a valid email address.' };
  }
  if (!isValidMobile(mobileNumber)) {
    return { ok: false, message: 'Please enter 10 digit mobile number.' };
  }
  if (payload.password.length < 8) {
    return { ok: false, message: 'Password must be at least 8 characters long.' };
  }
  if (payload.password !== payload.confirmPassword) {
    return { ok: false, message: 'Passwords do not match.' };
  }

  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password: payload.password,
      options: {
        emailRedirectTo: `${window.location.origin}/verify-email`,
        data: {
          full_name: fullName,
          mobile_number: mobileNumber,
        },
      },
    });

    if (error) {
      return { ok: false, message: formatAuthError(error) };
    }

    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      return {
        ok: false,
        message: 'An account with this email already exists. Please sign in instead.',
      };
    }

    // Store email safely in sessionStorage so /verify-email works across page refreshes
    savePendingVerificationEmail(email);

    const needsConfirmation = !data.session || !isUserEmailVerified(data.user);
    return {
      ok: true,
      email,
      data: { user: data.user, session: data.session },
      needsEmailConfirmation: needsConfirmation,
      message: needsConfirmation
        ? 'Verification code sent! Redirecting to verify your email…'
        : 'Account created! Welcome to Sri Vinayaga Textiles.',
    };
  } catch (err) {
    return { ok: false, message: formatAuthError(err) };
  }
}

export async function verifyEmailOtp(
  email: string,
  token: string
): Promise<AuthResult<{ user: User | null; session: Session | null }>> {
  if (!isSupabaseConfigured) {
    return { ok: false, message: 'Supabase is not configured. Check your .env file.' };
  }

  const trimmedEmail = email.trim();
  const cleanToken = token.replace(/\D/g, '');

  if (!isValidEmail(trimmedEmail)) {
    return { ok: false, message: 'Please provide the email address you signed up with.' };
  }
  if (cleanToken.length !== 6) {
    return { ok: false, message: 'Please enter all 6 digits of your verification code.' };
  }

  try {
    const { data, error } = await supabase.auth.verifyOtp({
      email: trimmedEmail,
      token: cleanToken,
      type: 'signup',
    });

    if (error) {
      return { ok: false, message: formatAuthError(error) };
    }

    clearPendingVerificationEmail();
    return {
      ok: true,
      data: { user: data.user, session: data.session },
      message: 'Account created & verified! Welcome to Sri Vinayaga Textiles…',
    };
  } catch (err) {
    return { ok: false, message: formatAuthError(err) };
  }
}

export async function resendSignupOtp(email: string): Promise<AuthResult> {
  if (!isSupabaseConfigured) {
    return { ok: false, message: 'Supabase is not configured. Check your .env file.' };
  }

  const trimmedEmail = email.trim();
  if (!isValidEmail(trimmedEmail)) {
    return { ok: false, message: 'Please enter a valid email address to resend the code.' };
  }

  try {
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: trimmedEmail,
    });

    if (error) {
      return { ok: false, message: formatAuthError(error) };
    }

    savePendingVerificationEmail(trimmedEmail);
    return {
      ok: true,
      message: 'A fresh 6-digit verification code has been sent to your email.',
    };
  } catch (err) {
    return { ok: false, message: formatAuthError(err) };
  }
}

export async function sendPasswordResetEmail(email: string): Promise<AuthResult> {
  if (!isSupabaseConfigured) {
    return { ok: false, message: 'Supabase is not configured. Check your .env file.' };
  }

  const trimmedEmail = email.trim();
  if (!isValidEmail(trimmedEmail)) {
    return { ok: false, message: 'Please enter the email address registered with your account.' };
  }

  try {
    const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) {
      return { ok: false, message: formatAuthError(error) };
    }
    return {
      ok: true,
      message: 'Password reset link sent! Please check your email inbox (and spam folder).',
    };
  } catch (err) {
    return { ok: false, message: formatAuthError(err) };
  }
}

export async function updateUserPassword(
  password: string,
  confirmPassword: string
): Promise<AuthResult> {
  if (!isSupabaseConfigured) {
    return { ok: false, message: 'Supabase is not configured. Check your .env file.' };
  }
  if (password.length < 8) {
    return { ok: false, message: 'New password must be at least 8 characters long.' };
  }
  if (password !== confirmPassword) {
    return { ok: false, message: 'Passwords do not match.' };
  }

  try {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      return { ok: false, message: formatAuthError(error) };
    }
    return { ok: true, message: 'Your password has been updated successfully.' };
  } catch (err) {
    return { ok: false, message: formatAuthError(err) };
  }
}

export async function signOutUser(): Promise<AuthResult> {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) {
      return { ok: false, message: formatAuthError(error) };
    }
    clearPendingVerificationEmail();
    try {
      localStorage.removeItem(REMEMBER_KEY);
      sessionStorage.removeItem(SESSION_MARKER);
    } catch {
      // Ignore storage access errors
    }
    return { ok: true, message: 'Signed out successfully.' };
  } catch (err) {
    return { ok: false, message: formatAuthError(err) };
  }
}
