import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Namen zoals de Supabase-integratie ze in Vercel zet; niet hernoemen.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const isConfigured = Boolean(url && key);

let client: SupabaseClient | null = null;

export function supabase(): SupabaseClient {
  if (!url || !key) {
    throw new Error(
      "Supabase is niet geconfigureerd. Zet NEXT_PUBLIC_SUPABASE_URL en NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.",
    );
  }
  client ??= createClient(url, key, { auth: { persistSession: false } });
  return client;
}
