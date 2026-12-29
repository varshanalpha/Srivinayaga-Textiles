import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey);

if (!isSupabaseConfigured) {
  console.warn(
    'Supabase is not configured. Check VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in your .env file.'
  );
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabasePublishableKey || 'placeholder-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
);

export async function checkSupabaseConnection(): Promise<{
  ok: boolean;
  status?: number;
  message: string;
}> {
  if (!isSupabaseConfigured) {
    return {
      ok: false,
      message: 'Missing VITE_SUPABASE_URL or VITE_SUPABASE_PUBLISHABLE_KEY in .env.',
    };
  }

  try {
    const response = await fetch(`${supabaseUrl}/auth/v1/health`, {
      headers: {
        apikey: supabasePublishableKey,
      },
    });
    if (!response.ok) {
      return {
        ok: false,
        status: response.status,
        message: `Supabase health check returned HTTP ${response.status}.`,
      };
    }
    return { ok: true, status: response.status, message: 'Connected to Supabase.' };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : 'Network error connecting to Supabase.',
    };
  }
}
