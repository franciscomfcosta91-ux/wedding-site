"use client";

import { createBrowserClient } from "@supabase/ssr";

/** Browser client for the admin area (login, MFA, direct uploads to Storage). */
export function createAdminBrowserClient() {
  return createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
}
