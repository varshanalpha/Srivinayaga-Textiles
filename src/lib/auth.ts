import type { AuthError, Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from './supabase';

const REMEMBER_KEY = 'svt_remember_me';
const SESSION_MARKER = 'svt_session_active';

export interface AuthResult<T = null> {
  ok: boolean;
  data?: T;
  message?: string;
  needsEmailConfirmation?: boolean;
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
  return digits.length >= 10 && digits.length <= 15;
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
  if (points === 2) {
    return { level: 'medium', score: 2, label: 'Medium' };
  }
  if (points === 3) {
    return { level: 'medium', score: 3, label: 'Medium' };
  }
  return { level: 'strong', score: 4, label: 'Strong' };
}

function formatAuthError(error: AuthError | unknown): string {
  if (!error || typeof error !== 'object') {
    return 'Something went wrong. Please try again.';
  }
  const err = error as Partial<AuthError> & { message?: string };
  const raw = (err.message || '').toLowerCase();

  if (raw.includes('invalid login credentials')) {
    return 'Incorrect email address or password. Please try again.';
  }
  if (raw.includes('email not confirmed')) {
    return 'Please confirm your email address using the link we sent to your inbox before signing in.';
  }
  if (raw.includes('user already registered') || raw.includes('already exists')) {
    return 'An account with this email already exists. Try signing in instead.';
  }
  if (raw.includes('rate limit') || raw.includes('too many requests')) {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  if (raw.includes('password should be')) {
    return err.message || 'Password does not meet security requirements.';
  }
  return err.message || 'Unable to complete authentication. Please try again.';
}

export function enforceRememberMePolicy(): void {
  try {
    const remember = localStorage.getItem(REMEMBER_KEY);
    const activeInTab = sessionStorage.getItem(SESSION_MARKER);
    // If the user explicitly unchecked "Remember me" and reopened a new browser session, sign out cleanly.
    if (remember === 'false' && !activeInTab) {
      localStorage.removeItem(REMEMBER_KEY);
      void supabase.auth.signOut();
    } else if (remember === 'false') {
      sessionStorage.setItem(SESSION_MARKER, '1');
    }
  } catch {
    // Ignore storage access errors in restricted browsing modes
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
      return { ok: false, message: formatAuthError(error) };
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

    return {
      ok: true,
      data: { user: data.user, session: data.session },
      message: 'Welcome back! Redirecting…',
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
    return { ok: false, message: 'Please enter a valid mobile number (10–15 digits).' };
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
        emailRedirectTo: `${window.location.origin}/login`,
        data: {
          full_name: fullName,
          mobile_number: mobileNumber,
        },
      },
    });

    if (error) {
      return { ok: false, message: formatAuthError(error) };
    }

    // Supabase returns an empty identities array when email already exists and confirmation is enabled
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      return {
        ok: false,
        message: 'An account with this email already exists. Please sign in instead.',
      };
    }

    const needsConfirmation = !data.session;
    return {
      ok: true,
      data: { user: data.user, session: data.session },
      needsEmailConfirmation: needsConfirmation,
      message: needsConfirmation
        ? 'Account created! Please check your email inbox to verify your address before signing in.'
        : 'Account created! Welcome to Srinivaga Textiles.',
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
