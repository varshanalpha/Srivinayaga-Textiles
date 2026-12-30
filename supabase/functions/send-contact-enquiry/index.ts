// Supabase Edge Function: send-contact-enquiry
// Validates, rate-limits, persists enquiries in `public.contact_enquiries`,
// and sends an HTML notification email via Resend to info.srivinayagatextiles@gmail.com.
//
// Required Edge Function Secrets (NEVER store in frontend/.env):
//   supabase secrets set RESEND_API_KEY=re_xxxxxxxxx
//   supabase secrets set OWNER_EMAIL=info.srivinayagatextiles@gmail.com
//   supabase secrets set RESEND_FROM_EMAIL="Sri Vinayaga Textiles <enquiries@yourdomain.com>"
//
// Deploy:
//   supabase functions deploy send-contact-enquiry --no-verify-jwt

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const DEFAULT_OWNER_EMAIL = 'info.srivinayagatextiles@gmail.com';
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS_PER_IP = 5;
const MAX_REQUESTS_PER_EMAIL = 3;

const ipBuckets = new Map<string, number[]>();

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const ALLOWED_ENQUIRY_TYPES = new Set([
  'Saree Enquiry',
  'Order Enquiry',
  'Product Availability',
  'Customization',
  'Shipping & Delivery',
  'Other',
]);

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  });
}

function sanitizeText(value: unknown, maxLen: number): string {
  return String(value ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

function normalizeSecretValue(value: string | undefined): { value: string; hadOuterQuotes: boolean } {
  const trimmed = (value ?? '').trim();
  if (
    trimmed.length >= 2 &&
    ((trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'")))
  ) {
    return { value: trimmed.slice(1, -1).trim(), hadOuterQuotes: true };
  }
  return { value: trimmed, hadOuterQuotes: false };
}

function extractEmailAddress(headerValue: string): string {
  const bracketMatch = headerValue.match(/<([^<>]+)>/);
  return (bracketMatch ? bracketMatch[1] : headerValue).trim().toLowerCase();
}

function isValidEmailFormat(address: string): boolean {
  return /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(address);
}

function sanitizeProviderMessage(message: unknown, customerEmail: string): string {
  let text = String(message ?? '')
    .replace(/[\r\n]+/g, ' ')
    .trim()
    .slice(0, 400);
  if (customerEmail) {
    const escaped = customerEmail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    text = text.replace(new RegExp(escaped, 'gi'), '[customer-email]');
  }
  // Redact any accidental bearer/re_ tokens just in case
  text = text.replace(/\bre_[A-Za-z0-9_]+\b/g, '[redacted-key]');
  return text;
}

function escapeHtml(input: string): string {
  return input
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function normalizeIndianPhone(raw: string): string {
  let digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  return digits;
}

function checkIpRateLimit(ip: string): boolean {
  const now = Date.now();
  const prev = (ipBuckets.get(ip) ?? []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (prev.length >= MAX_REQUESTS_PER_IP) {
    ipBuckets.set(ip, prev);
    return false;
  }
  prev.push(now);
  ipBuckets.set(ip, prev);
  return true;
}

function formatSubmissionTimestamp(isoDate: string): string {
  const date = new Date(isoDate);
  const ist = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'full',
    timeStyle: 'short',
  }).format(date);
  return `${ist} (IST)`;
}

function buildHtmlEmail(args: {
  name: string;
  phoneDisplay: string;
  phoneHref: string;
  email: string;
  enquiryType: string;
  message: string;
  submittedAt: string;
  enquiryId: string;
}): string {
  const safeName = escapeHtml(args.name);
  const safePhone = escapeHtml(args.phoneDisplay);
  const safePhoneHref = escapeHtml(args.phoneHref);
  const safeEmail = escapeHtml(args.email);
  const safeType = escapeHtml(args.enquiryType);
  const safeMessage = escapeHtml(args.message);
  const safeDate = escapeHtml(args.submittedAt);
  const safeId = escapeHtml(args.enquiryId);

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>New Customer Enquiry – Sri Vinayaga Textiles</title>
  </head>
  <body style="margin:0;padding:24px 12px;background-color:#FFF7EC;font-family:Georgia,'Times New Roman',serif;color:#38231C;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background-color:#FFFBF4;border:1.5px solid #D9B266;border-radius:16px;overflow:hidden;">
      <tr>
        <td style="background-color:#641C25;padding:26px 28px;text-align:center;border-bottom:3px solid #C58A22;">
          <p style="margin:0;font-size:11px;letter-spacing:2.4px;text-transform:uppercase;color:#F5D78E;font-family:Arial,Helvetica,sans-serif;">
            New Customer Enquiry
          </p>
          <h1 style="margin:8px 0 0;font-size:26px;font-weight:bold;color:#FFF7EC;letter-spacing:0.3px;">
            Sri Vinayaga Textiles
          </h1>
          <p style="margin:6px 0 0;font-size:12.5px;color:#F4DFB0;font-style:italic;">
            Tradition in Every Weave, Elegance in Every Drape.
          </p>
        </td>
      </tr>

      <tr>
        <td style="padding:28px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;font-family:Arial,Helvetica,sans-serif;font-size:14px;">
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid #EBD8B7;color:#7A430C;font-weight:bold;width:36%;">
                Customer Name
              </td>
              <td style="padding:10px 0;border-bottom:1px solid #EBD8B7;color:#38231C;">
                ${safeName}
              </td>
            </tr>
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid #EBD8B7;color:#7A430C;font-weight:bold;">
                Phone Number
              </td>
              <td style="padding:10px 0;border-bottom:1px solid #EBD8B7;">
                <a href="tel:${safePhoneHref}" style="color:#641C25;text-decoration:none;font-weight:bold;">
                  ${safePhone}
                </a>
              </td>
            </tr>
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid #EBD8B7;color:#7A430C;font-weight:bold;">
                Email Address
              </td>
              <td style="padding:10px 0;border-bottom:1px solid #EBD8B7;">
                <a href="mailto:${safeEmail}" style="color:#641C25;text-decoration:underline;">
                  ${safeEmail}
                </a>
              </td>
            </tr>
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid #EBD8B7;color:#7A430C;font-weight:bold;">
                Enquiry Type
              </td>
              <td style="padding:10px 0;border-bottom:1px solid #EBD8B7;">
                <span style="display:inline-block;padding:4px 12px;border-radius:999px;background-color:#F8E6C2;border:1px solid #D9B266;color:#641C25;font-size:12.5px;font-weight:bold;">
                  ${safeType}
                </span>
              </td>
            </tr>
            <tr>
              <td style="padding:10px 0;color:#7A430C;font-weight:bold;">
                Submitted On
              </td>
              <td style="padding:10px 0;color:#4E352A;font-size:13px;">
                ${safeDate}
              </td>
            </tr>
          </table>

          <div style="margin-top:22px;">
            <p style="margin:0 0 8px;font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:bold;letter-spacing:1.2px;text-transform:uppercase;color:#7A430C;">
              Customer Message
            </p>
            <div style="background-color:#FFF7EC;border:1px solid #E6CFA3;border-left:4px solid #C58A22;border-radius:10px;padding:16px 18px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.6;color:#38231C;white-space:pre-wrap;">${safeMessage}</div>
          </div>

          <p style="margin:22px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#7A5E4B;text-align:center;">
            Reply directly to this email to respond to ${safeName}.<br />
            Reference ID: <span style="font-family:monospace;">${safeId}</span>
          </p>
        </td>
      </tr>

      <tr>
        <td style="background-color:#F7EAD2;padding:14px 20px;text-align:center;font-family:Arial,Helvetica,sans-serif;font-size:11.5px;color:#6E4B2B;border-top:1px solid #E6CFA3;">
          Sri Vinayaga Textiles · Madurai, Tamil Nadu
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS });
  }
  if (req.method !== 'POST') {
    return jsonResponse({ ok: false, saved: false, emailSent: false, error: 'Method not allowed.' }, 405);
  }

  try {
    const clientIp =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      req.headers.get('cf-connecting-ip') ||
      'unknown';

    if (!checkIpRateLimit(clientIp)) {
      return jsonResponse(
        {
          ok: false,
          saved: false,
          emailSent: false,
          error: 'Too many enquiries submitted recently. Please wait a few minutes and try again.',
        },
        429
      );
    }

    const payload = await req.json().catch(() => null);
    if (!payload || typeof payload !== 'object') {
      return jsonResponse(
        { ok: false, saved: false, emailSent: false, error: 'Invalid request payload.' },
        400
      );
    }

    // Silent honeypot trap for automated spam bots
    const honeypot = sanitizeText((payload as Record<string, unknown>).website, 200);
    if (honeypot) {
      return jsonResponse({ ok: true, saved: false, emailSent: false });
    }

    const name = sanitizeText((payload as Record<string, unknown>).name, 120);
    const rawPhone = sanitizeText((payload as Record<string, unknown>).phone, 32);
    const phoneDigits = normalizeIndianPhone(rawPhone);
    const email = sanitizeText((payload as Record<string, unknown>).email, 254).toLowerCase();
    const enquiryType = sanitizeText((payload as Record<string, unknown>).enquiryType, 60);
    const message = sanitizeText((payload as Record<string, unknown>).message, 3000);

    // Server-side validation
    if (name.length < 2) {
      return jsonResponse(
        { ok: false, saved: false, emailSent: false, error: 'Please enter your name (at least 2 characters).' },
        400
      );
    }
    if (!/^[6-9]\d{9}$/.test(phoneDigits)) {
      return jsonResponse(
        { ok: false, saved: false, emailSent: false, error: 'Please enter a valid 10-digit Indian mobile number.' },
        400
      );
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return jsonResponse(
        { ok: false, saved: false, emailSent: false, error: 'Please enter a valid email address.' },
        400
      );
    }
    if (!ALLOWED_ENQUIRY_TYPES.has(enquiryType)) {
      return jsonResponse(
        { ok: false, saved: false, emailSent: false, error: 'Please select a valid enquiry type.' },
        400
      );
    }
    if (message.length < 10) {
      return jsonResponse(
        { ok: false, saved: false, emailSent: false, error: 'Please enter a message of at least 10 characters.' },
        400
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const resendApiKey = normalizeSecretValue(Deno.env.get('RESEND_API_KEY')).value;
    const ownerSecret = normalizeSecretValue(Deno.env.get('OWNER_EMAIL'));
    const ownerEmail = ownerSecret.value || DEFAULT_OWNER_EMAIL;
    const fromSecret = normalizeSecretValue(Deno.env.get('RESEND_FROM_EMAIL'));
    const resendFromEmail = fromSecret.value;

    if (!supabaseUrl || !serviceRoleKey) {
      console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.');
      return jsonResponse(
        { ok: false, saved: false, emailSent: false, error: 'Server database configuration is missing.' },
        500
      );
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    // Per-email database rate limit (max 3 enquiries / 10 minutes)
    const sinceIso = new Date(Date.now() - RATE_LIMIT_WINDOW_MS).toISOString();
    const { count: recentCount } = await adminClient
      .from('contact_enquiries')
      .select('id', { count: 'exact', head: true })
      .eq('email', email)
      .gte('created_at', sinceIso);

    if (typeof recentCount === 'number' && recentCount >= MAX_REQUESTS_PER_EMAIL) {
      return jsonResponse(
        {
          ok: false,
          saved: false,
          emailSent: false,
          error: 'You have already submitted multiple enquiries recently. Please wait a few minutes before sending another.',
        },
        429
      );
    }

    const phoneDisplay = `+91 ${phoneDigits.slice(0, 5)} ${phoneDigits.slice(5)}`;
    const phoneHref = `+91${phoneDigits}`;

    // 1. Persist enquiry FIRST so customer data is never lost even if email fails
    const { data: inserted, error: dbError } = await adminClient
      .from('contact_enquiries')
      .insert({
        name,
        phone: phoneDisplay,
        email,
        enquiry_type: enquiryType,
        message,
        status: 'pending',
      })
      .select('id, created_at')
      .single();

    if (dbError || !inserted) {
      console.error('contact_enquiries insert failed:', dbError?.code || 'unknown');
      return jsonResponse(
        {
          ok: false,
          saved: false,
          emailSent: false,
          error: 'Unable to save your enquiry right now. Please try again shortly.',
        },
        500
      );
    }

    // 2. Send notification email via Resend API
    if (!resendApiKey || !resendFromEmail) {
      console.error('Resend secrets missing:', {
        hasApiKey: Boolean(resendApiKey),
        hasFromEmail: Boolean(resendFromEmail),
      });
      return jsonResponse(
        {
          ok: true,
          saved: true,
          emailSent: false,
          id: inserted.id,
          warning:
            'Your enquiry was saved safely, but email notification could not be dispatched because mail settings are incomplete.',
        },
        200
      );
    }

    const fromAddress = extractEmailAddress(resendFromEmail);
    const fromDomain = fromAddress.includes('@') ? fromAddress.split('@')[1] : 'invalid';
    if (!isValidEmailFormat(fromAddress) || !isValidEmailFormat(ownerEmail)) {
      console.error('Resend email configuration format invalid:', {
        fromFormatValid: isValidEmailFormat(fromAddress),
        fromHadOuterQuotes: fromSecret.hadOuterQuotes,
        fromDomain,
        ownerFormatValid: isValidEmailFormat(ownerEmail),
        ownerHadOuterQuotes: ownerSecret.hadOuterQuotes,
        ownerMatchesDefault: ownerEmail.toLowerCase() === DEFAULT_OWNER_EMAIL,
      });
      return jsonResponse(
        {
          ok: true,
          saved: true,
          emailSent: false,
          id: inserted.id,
          warning:
            'Your enquiry has been saved safely, but the email notification could not be sent right now. Our team will still see it in our records.',
        },
        200
      );
    }

    const submittedAt = formatSubmissionTimestamp(inserted.created_at);
    const subject = 'New Customer Enquiry – Sri Vinayaga Textiles';
    const htmlBody = buildHtmlEmail({
      name,
      phoneDisplay,
      phoneHref,
      email,
      enquiryType,
      message,
      submittedAt,
      enquiryId: inserted.id,
    });
    const textBody = [
      subject,
      '',
      `Customer Name: ${name}`,
      `Phone Number: ${phoneDisplay}`,
      `Email Address: ${email}`,
      `Enquiry Type: ${enquiryType}`,
      `Submitted On: ${submittedAt}`,
      `Reference ID: ${inserted.id}`,
      '',
      'Message:',
      message,
    ].join('\n');

    const resendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: resendFromEmail,
        to: [ownerEmail],
        reply_to: email,
        subject,
        html: htmlBody,
        text: textBody,
      }),
    });

    const resendRawBody = await resendRes.text();
    let resendData: Record<string, unknown> | null = null;
    try {
      resendData = resendRawBody ? (JSON.parse(resendRawBody) as Record<string, unknown>) : null;
    } catch {
      resendData = null;
    }

    if (!resendRes.ok) {
      // Log safe Resend diagnostics only — never print API keys or customer PII
      console.error('Resend API rejected email:', JSON.stringify({
        enquiryId: inserted.id,
        status: resendRes.status,
        errorName: typeof resendData?.name === 'string' ? resendData.name : 'unknown',
        errorMessage: sanitizeProviderMessage(resendData?.message ?? resendRawBody, email),
        fromDomain,
        fromHadOuterQuotes: fromSecret.hadOuterQuotes,
        ownerMatchesDefault: ownerEmail.toLowerCase() === DEFAULT_OWNER_EMAIL,
        ownerHadOuterQuotes: ownerSecret.hadOuterQuotes,
      }));
      return jsonResponse(
        {
          ok: true,
          saved: true,
          emailSent: false,
          id: inserted.id,
          warning:
            'Your enquiry has been saved safely, but the email notification could not be sent right now. Our team will still see it in our records.',
        },
        200
      );
    }

    const resendEmailId = typeof resendData?.id === 'string' ? resendData.id : '';
    if (!resendEmailId) {
      console.error('Resend API returned 2xx without message id:', JSON.stringify({
        enquiryId: inserted.id,
        status: resendRes.status,
      }));
      return jsonResponse(
        {
          ok: true,
          saved: true,
          emailSent: false,
          id: inserted.id,
          warning:
            'Your enquiry has been saved safely, but the email notification could not be confirmed right now. Our team will still see it in our records.',
        },
        200
      );
    }

    console.log('Resend API accepted email:', JSON.stringify({
      enquiryId: inserted.id,
      resendEmailId,
      fromDomain,
      ownerMatchesDefault: ownerEmail.toLowerCase() === DEFAULT_OWNER_EMAIL,
    }));

    return jsonResponse(
      {
        ok: true,
        saved: true,
        emailSent: true,
        id: inserted.id,
      },
      200
    );
  } catch {
    console.error('Unexpected error processing contact enquiry.');
    return jsonResponse(
      { ok: false, saved: false, emailSent: false, error: 'Unable to process your enquiry right now.' },
      500
    );
  }
});
