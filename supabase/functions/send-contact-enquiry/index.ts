// Supabase Edge Function: send-contact-enquiry
// Stores validated enquiries in public.contact_enquiries and sends an email notification via Resend.
//
// Required Supabase Edge Function Secrets (NEVER hardcode or expose in frontend):
//   supabase secrets set RESEND_API_KEY=re_xxxxxxxxx
//   supabase secrets set CONTACT_RECIPIENT_EMAIL=your-business-email@yourdomain.com
//   supabase secrets set RESEND_FROM_EMAIL="Sri Vinayaga Textiles <enquiries@yourdomain.com>"
//
// Deploy with:
//   supabase functions deploy send-contact-enquiry

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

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

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS });
  }
  if (req.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
  }

  try {
    const payload = await req.json();
    const name = String(payload?.name ?? '').trim();
    const rawPhone = String(payload?.phone ?? '').trim();
    const phoneDigits = normalizeIndianPhone(rawPhone);
    const email = String(payload?.email ?? '').trim();
    const enquiryType = String(payload?.enquiryType ?? '').trim();
    const message = String(payload?.message ?? '').trim();

    if (name.length < 2) {
      return jsonResponse({ ok: false, error: 'Please enter your name.' }, 400);
    }
    if (!/^[6-9]\d{9}$/.test(phoneDigits)) {
      return jsonResponse(
        { ok: false, error: 'Please enter a valid 10-digit Indian mobile number.' },
        400
      );
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return jsonResponse({ ok: false, error: 'Please enter a valid email address.' }, 400);
    }
    if (!ALLOWED_ENQUIRY_TYPES.has(enquiryType)) {
      return jsonResponse({ ok: false, error: 'Please select a valid enquiry type.' }, 400);
    }
    if (message.length < 10) {
      return jsonResponse(
        { ok: false, error: 'Please enter a message of at least 10 characters.' },
        400
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    const recipientEmail = Deno.env.get('CONTACT_RECIPIENT_EMAIL');
    const fromEmail = Deno.env.get('RESEND_FROM_EMAIL');

    if (!supabaseUrl || !serviceRoleKey) {
      return jsonResponse({ ok: false, error: 'Server database configuration is missing.' }, 500);
    }
    if (!resendApiKey || !recipientEmail || !fromEmail) {
      return jsonResponse(
        { ok: false, error: 'Email notification secrets are not configured on the server.' },
        500
      );
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { data: inserted, error: dbError } = await adminClient
      .from('contact_enquiries')
      .insert({
        name,
        phone: `+91 ${phoneDigits}`,
        email,
        enquiry_type: enquiryType,
        message,
      })
      .select('id')
      .single();

    if (dbError) {
      console.error('Insert error:', dbError);
      return jsonResponse({ ok: false, error: 'Unable to save your enquiry right now.' }, 500);
    }

    const htmlBody = `
      <div style="font-family: Georgia, serif; background: #FFF7EC; padding: 24px; color: #38231C;">
        <div style="max-width: 560px; margin: 0 auto; background: #FFFBF4; border: 1px solid #C58A22; border-radius: 14px; padding: 24px;">
          <h2 style="margin: 0 0 8px; color: #641C25;">New Contact Enquiry</h2>
          <p style="margin: 0 0 16px; color: #7A430C; font-size: 14px;">Sri Vinayaga Textiles — Website Contact Form</p>
          <hr style="border: 0; border-top: 1px solid #E8D2AC; margin: 16px 0;" />
          <p><strong>Name:</strong> ${escapeHtml(name)}</p>
          <p><strong>Phone:</strong> +91 ${escapeHtml(phoneDigits)}</p>
          <p><strong>Email:</strong> ${escapeHtml(email)}</p>
          <p><strong>Enquiry Type:</strong> ${escapeHtml(enquiryType)}</p>
          <p style="margin-top: 14px;"><strong>Message:</strong></p>
          <p style="white-space: pre-wrap; background: #FFF7EC; padding: 12px; border-radius: 8px; border: 1px solid #E8D2AC;">${escapeHtml(message)}</p>
        </div>
      </div>
    `;

    const resendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [recipientEmail],
        reply_to: email,
        subject: `[${enquiryType}] New Enquiry from ${name}`,
        html: htmlBody,
        text: `New Contact Enquiry\n\nName: ${name}\nPhone: +91 ${phoneDigits}\nEmail: ${email}\nType: ${enquiryType}\n\nMessage:\n${message}`,
      }),
    });

    if (!resendRes.ok) {
      const detail = await resendRes.text();
      console.error('Resend error:', resendRes.status, detail);
      return jsonResponse(
        {
          ok: false,
          error: 'Your enquiry was saved, but the email notification could not be sent right now.',
        },
        502
      );
    }

    return jsonResponse({ ok: true, id: inserted.id });
  } catch (err) {
    console.error('Unexpected error:', err);
    return jsonResponse({ ok: false, error: 'Unable to process your enquiry right now.' }, 500);
  }
});
