import { createClient } from "@supabase/supabase-js";

const rawUrl = import.meta.env.VITE_SUPABASE_URL;
const rawKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

function looksLikeRealUrl(value: string | undefined) {
  if (!value) return false;
  if (value.includes("PASTE_YOUR")) return false;
  return /^https?:\/\//.test(value);
}

function looksLikeRealKey(value: string | undefined) {
  if (!value) return false;
  if (value.includes("PASTE_YOUR")) return false;
  return value.length > 20;
}

export const isSupabaseConfigured =
  looksLikeRealUrl(rawUrl) && looksLikeRealKey(rawKey);

if (!isSupabaseConfigured && import.meta.env.DEV) {
  console.warn(
    "[Shears & Steel] Running in demo mode — no Supabase credentials detected. " +
      "Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env to connect.",
  );
}

// Always pass a syntactically valid URL & key to createClient so the
// constructor never throws. Real network calls only happen when the app
// is fully configured.
const safeUrl = looksLikeRealUrl(rawUrl)
  ? rawUrl
  : "https://placeholder.supabase.co";
const safeKey = looksLikeRealKey(rawKey) ? rawKey : "placeholder-anon-key";

export const supabase = createClient(safeUrl, safeKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
});
