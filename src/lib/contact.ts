import { isSupabaseConfigured, supabase } from './supabase';

export const ENQUIRY_TYPES = [
  'Saree Enquiry',
  'Order Enquiry',
  'Product Availability',
  'Customization',
  'Shipping & Delivery',
  'Other',
] as const;

export type EnquiryType = (typeof ENQUIRY_TYPES)[number];

export interface ContactEnquiryPayload {
  name: string;
  phone: string;
  email: string;
  enquiryType: EnquiryType | '';
  message: string;
  /** Invisible spam-trap honeypot — must always remain empty for real users */
  website?: string;
}

export type ContactFieldErrors = Partial<Record<keyof ContactEnquiryPayload, string>>;

export interface ContactSubmitResult {
  ok: boolean;
  saved: boolean;
  emailSent: boolean;
  message: string;
}

export function normalizeIndianPhone(raw: string): string {
  let digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  return digits;
}

export function validateContactEnquiry(payload: ContactEnquiryPayload): ContactFieldErrors {
  const errors: ContactFieldErrors = {};

  const name = payload.name.trim();
  if (name.length < 2) {
    errors.name = 'Please enter your name.';
  } else if (name.length > 120) {
    errors.name = 'Name must be under 120 characters.';
  }

  const digits = normalizeIndianPhone(payload.phone);
  if (!/^[6-9]\d{9}$/.test(digits)) {
    errors.phone = 'Please enter a valid 10-digit Indian mobile number.';
  }

  const email = payload.email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!payload.enquiryType || !ENQUIRY_TYPES.includes(payload.enquiryType)) {
    errors.enquiryType = 'Please select an enquiry type.';
  }

  const message = payload.message.trim();
  if (message.length < 10) {
    errors.message = 'Please enter a message of at least 10 characters.';
  } else if (message.length > 3000) {
    errors.message = 'Message must be under 3000 characters.';
  }

  return errors;
}

export async function submitContactEnquiry(
  payload: ContactEnquiryPayload
): Promise<ContactSubmitResult> {
  if (!isSupabaseConfigured) {
    return {
      ok: false,
      saved: false,
      emailSent: false,
      message: 'Supabase is not configured. Please check your environment settings.',
    };
  }

  try {
    const { data, error } = await supabase.functions.invoke('send-contact-enquiry', {
      body: {
        name: payload.name.trim(),
        phone: payload.phone.trim(),
        email: payload.email.trim(),
        enquiryType: payload.enquiryType,
        message: payload.message.trim(),
        website: payload.website ?? '',
      },
    });

    if (error) {
      const msg = error.message || '';
      if (msg.toLowerCase().includes('failed to send a request') || msg.toLowerCase().includes('404')) {
        return {
          ok: false,
          saved: false,
          emailSent: false,
          message:
            'The enquiry service is not deployed yet. Please deploy send-contact-enquiry and configure your Resend secrets.',
        };
      }
      return {
        ok: false,
        saved: false,
        emailSent: false,
        message: 'Unable to send your message right now. Please try again shortly.',
      };
    }

    const res = data as {
      ok?: boolean;
      saved?: boolean;
      emailSent?: boolean;
      error?: string;
      warning?: string;
    } | null;

    if (!res || res.ok === false || res.saved === false) {
      // Handle silent honeypot success safely
      if (res?.ok === true && res.saved === false && !res.error) {
        return {
          ok: true,
          saved: true,
          emailSent: true,
          message: "Thank you! Your enquiry has been submitted successfully. We'll get back to you soon.",
        };
      }
      return {
        ok: false,
        saved: false,
        emailSent: false,
        message:
          typeof res?.error === 'string'
            ? res.error
            : 'Unable to submit your enquiry right now. Please try again.',
      };
    }

    if (res.saved && res.emailSent === false) {
      return {
        ok: true,
        saved: true,
        emailSent: false,
        message:
          res.warning ||
          'Your enquiry has been saved safely, but email notification delivery needs attention.',
      };
    }

    return {
      ok: true,
      saved: true,
      emailSent: true,
      message: "Thank you! Your enquiry has been submitted successfully. We'll get back to you soon.",
    };
  } catch {
    return {
      ok: false,
      saved: false,
      emailSent: false,
      message: 'Unable to connect right now. Please check your connection and try again.',
    };
  }
}
