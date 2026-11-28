import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Cookie-less, anonymous Supabase client for rendering public pages on the
 * server. Row Level Security limits it to published content. Returns `null`
 * when Supabase is not configured, so the public site still renders (with
 * honest empty states) during local development.
 */
export function createPublicClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

export function isSupabaseConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export function mediaPublicUrl(storagePath: string): string | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) return null;
  return `${url.replace(/\/$/, "")}/storage/v1/object/public/media/${storagePath
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;
}
