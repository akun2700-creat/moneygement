import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Production data path. The app runs in local demo mode unless BOTH env vars
// are present, in which case `getSupabase()` returns a configured client and
// the data-access layer can target Supabase (see docs/PRODUCT.md §9).

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && anonKey);

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!client) {
    client = createClient(url as string, anonKey as string, {
      auth: { persistSession: true, autoRefreshToken: true },
    });
  }
  return client;
}
