"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth/dal";
import { settingsSchema } from "@/lib/settings/schema";
import { SETTINGS_TAG } from "@/lib/settings/get";
import { CONTENT_TAG } from "@/lib/content/articles";

export type SettingsResult = { ok: true } | { ok: false; error: string };

export async function saveSettings(raw: unknown): Promise<SettingsResult> {
  const { supabase, userId } = await requireAdmin();
  const parsed = settingsSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Definições inválidas." };
  const { error } = await supabase.from("site_settings").update({ data: parsed.data }).eq("id", 1);
  if (error) return { ok: false, error: "Não foi possível guardar." };
  await supabase.from("audit_log").insert({ actor: userId, action: "update", entity: "site_settings", entity_id: "1" });
  updateTag(SETTINGS_TAG);
  updateTag(CONTENT_TAG);
  return { ok: true };
}
