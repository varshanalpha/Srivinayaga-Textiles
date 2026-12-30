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
}

export type ContactFieldErrors = Partial<Record<keyof ContactEnquiryPayload, string>>;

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

  if (payload.name.trim().length < 2) {
    errors.name = 'Please enter your name.';
  }

  const digits = normalizeIndianPhone(payload.phone);
  if (!/^[6-9]\d{9}$/.test(digits)) {
    errors.phone = 'Please enter a valid 10-digit Indian mobile number.';
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!payload.enquiryType || !ENQUIRY_TYPES.includes(payload.enquiryType)) {
    errors.enquiryType = 'Please select an enquiry type.';
  }

  if (payload.message.trim().length < 10) {
    errors.message = 'Please enter a message of at least 10 characters.';
  }

  return errors;
}

export async function submitContactEnquiry(payload: ContactEnquiryPayload): Promise<{
  ok: boolean;
  message: string;
}> {
  if (!isSupabaseConfigured) {
    return {
      ok: false,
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
      },
    });

    if (error) {
      const msg = error.message || '';
      if (msg.toLowerCase().includes('failed to send a request') || msg.toLowerCase().includes('404')) {
        return {
          ok: false,
          message:
            'The enquiry service is not deployed yet. Please deploy the send-contact-enquiry Supabase Edge Function and configure your Resend secrets.',
        };
      }
      return {
        ok: false,
        message: 'Unable to send your message right now. Please try again or call us directly.',
      };
    }

    if (data && data.ok === false) {
      return {
        ok: false,
        message: typeof data.error === 'string' ? data.error : 'Unable to send your message.',
      };
    }

    return {
      ok: true,
      message: 'Thank you for reaching out! Our Madurai team has received your enquiry and will respond shortly.',
    };
  } catch {
    return {
      ok: false,
      message: 'Unable to connect right now. Please try again in a moment.',
    };
  }
}
