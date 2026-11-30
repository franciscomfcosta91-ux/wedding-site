"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/dal";
import { redirectConflict, redirectSchema } from "@/lib/admin/redirects";

export type RedirectState = { error?: string; ok?: boolean };

export async function createRedirect(_prev: RedirectState, form: FormData): Promise<RedirectState> {
  const { supabase, userId } = await requireAdmin();
  const parsed = redirectSchema.safeParse({ from: form.get("from"), to: form.get("to") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const { data: existing } = await supabase.from("redirects").select("from_path, to_path");
  const conflict = redirectConflict((existing ?? []).map((r) => ({ from: r.from_path, to: r.to_path })), parsed.data);
  if (conflict) return { error: conflict };
  const { error } = await supabase.from("redirects").insert({ from_path: parsed.data.from, to_path: parsed.data.to, permanent: true });
  if (error) return { error: "Não foi possível criar o redirecionamento." };
  await supabase.from("audit_log").insert({ actor: userId, action: "create", entity: "redirect", details: parsed.data });
  revalidatePath("/admin/redirects");
  return { ok: true };
}

export async function deleteRedirect(id: string) {
  const { supabase, userId } = await requireAdmin();
  await supabase.from("redirects").delete().eq("id", id);
  await supabase.from("audit_log").insert({ actor: userId, action: "delete", entity: "redirect", entity_id: id });
  revalidatePath("/admin/redirects");
}
