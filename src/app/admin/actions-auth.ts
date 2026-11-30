"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createSessionClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/public";
import { headers } from "next/headers";
import { rateLimit } from "@/lib/security/rate-limit";

const credentials = z.object({
  email: z.email().max(320),
  password: z.string().min(8).max(200),
});

export type LoginState = { error?: string };

export async function signIn(_prev: LoginState, form: FormData): Promise<LoginState> {
  if (!isSupabaseConfigured()) return { error: "O Supabase não está configurado." };
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  const email = String(form.get("email") ?? "").toLowerCase().slice(0, 320);
  // 10 attempts per 15 minutes per IP and per account.
  if (!rateLimit(`login:ip:${ip}`, 10, 15 * 60_000).ok || !rateLimit(`login:email:${email}`, 10, 15 * 60_000).ok) {
    return { error: "Demasiadas tentativas. Tente novamente dentro de alguns minutos." };
  }
  const parsed = credentials.safeParse({ email: form.get("email"), password: form.get("password") });
  if (!parsed.success) return { error: "Email ou palavra-passe inválidos." };
  const supabase = await createSessionClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  // Same message for every failure: do not reveal whether the account exists.
  if (error) return { error: "Email ou palavra-passe inválidos." };
  redirect("/admin/mfa");
}

export async function signOut() {
  if (isSupabaseConfigured()) {
    const supabase = await createSessionClient();
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}
