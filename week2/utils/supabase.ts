import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Values come from .env (git-ignored). Expo bundles any EXPO_PUBLIC_ variable into the app,
// so this must be the PUBLISHABLE key: what it can do is limited by grants and RLS.
// The direct `process.env.EXPO_PUBLIC_...` access is required for Expo to inline the value.
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_KEY;

function findConfigError(): string | null {
  if (!supabaseUrl || !supabaseKey) {
    return (
      'Supabase is not configured. Copy .env.example to .env, fill in ' +
      'EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_KEY, then restart Expo.'
    );
  }
  // https:// for a hosted project; plain http only for a local Supabase stack on this machine.
  const isHosted = /^https:\/\/\S+$/.test(supabaseUrl);
  const isLocal = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/?$/.test(supabaseUrl);
  if (!isHosted && !isLocal) {
    return 'EXPO_PUBLIC_SUPABASE_URL must be your project URL, starting with https://';
  }
  return null;
}

// A readable message when configuration is missing, or null when it's fine.
// Screens show this instead of crashing.
export const supabaseConfigError = findConfigError();

// The shared client, or null when configuration is missing.
// There is no login in this app, so no session is stored or refreshed.
export const supabase: SupabaseClient | null =
  supabaseConfigError === null
    ? createClient(supabaseUrl!, supabaseKey!, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      })
    : null;
