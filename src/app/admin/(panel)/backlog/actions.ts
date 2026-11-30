"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/dal";
import { backlogRows } from "@/content/backlog";

export type BacklogState = { message?: string; error?: string };

export async function importInitialBacklog(): Promise<BacklogState> {
  const { supabase } = await requireAdmin();
  const { error, count } = await supabase
    .from("editorial_backlog")
    .upsert(backlogRows(), { onConflict: "lang,primary_keyword", ignoreDuplicates: true, count: "exact" });
  if (error) return { error: "Não foi possível importar." };
  revalidatePath("/admin/backlog");
  return { message: `Importados ${count ?? 0} tópicos (os existentes não foram alterados).` };
}

export async function setBacklogStatus(id: string, status: string) {
  const { supabase } = await requireAdmin();
  const parsed = z.enum(["idea", "planned", "drafting", "review", "published", "discarded"]).safeParse(status);
  if (!parsed.success) return;
  await supabase.from("editorial_backlog").update({ status: parsed.data }).eq("id", id);
  revalidatePath("/admin/backlog");
}

/** Import real keyword research: CSV lines "lang,keyword,volume,source". */
export async function importKeywordData(_p: BacklogState, form: FormData): Promise<BacklogState> {
  const { supabase } = await requireAdmin();
  const text = String(form.get("csv") ?? "").slice(0, 200_000);
  let updated = 0;
  const errors: string[] = [];
  for (const [n, line] of text.split(/\r?\n/).entries()) {
    if (!line.trim()) continue;
    const [lang, keyword, volume, ...source] = line.split(",").map((c) => c.trim());
    const v = Number(volume);
    if ((lang !== "pt" && lang !== "en") || !keyword || !Number.isInteger(v) || v < 0) {
      errors.push(`linha ${n + 1}`);
      continue;
    }
    const { count } = await supabase
      .from("editorial_backlog")
      .update({ keyword_volume: v, keyword_source: source.join(",").slice(0, 200) || null }, { count: "exact" })
      .eq("lang", lang)
      .eq("primary_keyword", keyword);
    updated += count ?? 0;
  }
  revalidatePath("/admin/backlog");
  return { message: `${updated} tópicos atualizados.${errors.length ? ` Ignoradas: ${errors.slice(0, 10).join(", ")}.` : ""}` };
}
