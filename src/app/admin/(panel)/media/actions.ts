"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/dal";
import { CONTENT_TAG } from "@/lib/content/articles";

const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp", "image/avif"] as const;
const MAX_BYTES = 10 * 1024 * 1024;

const metaSchema = z.object({
  altPt: z.string().trim().min(1, "Texto alternativo (PT) obrigatório").max(300),
  altEn: z.string().trim().min(1, "Texto alternativo (EN) obrigatório").max(300),
  captionPt: z.string().trim().max(500),
  captionEn: z.string().trim().max(500),
  credit: z.string().trim().max(200),
  license: z.string().trim().min(1, "Licença obrigatória").max(200),
  copyrightOwner: z.string().trim().min(1, "Titular dos direitos obrigatório").max(200),
  sourceUrl: z.string().trim().max(2000).refine((u) => u === "" || /^https:\/\//.test(u), "URL de origem inválido"),
});

const createSchema = metaSchema.extend({
  storagePath: z.string().regex(/^\d{4}\/\d{2}\/[0-9a-f-]{36}\.(jpg|png|webp|avif)$/),
  mimeType: z.enum(ALLOWED_MIME),
  width: z.number().int().positive().max(20000),
  height: z.number().int().positive().max(20000),
  bytes: z.number().int().positive().max(MAX_BYTES),
});

export type MediaResult = { ok: true } | { ok: false; error: string };

function row(m: z.infer<typeof metaSchema>) {
  return {
    alt_pt: m.altPt,
    alt_en: m.altEn,
    caption_pt: m.captionPt || null,
    caption_en: m.captionEn || null,
    credit: m.credit || null,
    license: m.license,
    copyright_owner: m.copyrightOwner,
    source_url: m.sourceUrl || null,
  };
}

export async function createMedia(raw: unknown): Promise<MediaResult> {
  const { supabase } = await requireAdmin();
  const parsed = createSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  const m = parsed.data;
  // Confirm the object really exists in Storage before recording it.
  const folder = m.storagePath.split("/").slice(0, 2).join("/");
  const name = m.storagePath.split("/")[2];
  const { data: objects } = await supabase.storage.from("media").list(folder, { search: name });
  if (!objects?.some((o) => o.name === name)) return { ok: false, error: "O ficheiro não foi encontrado no armazenamento." };
  const { error } = await supabase.from("media").insert({
    storage_path: m.storagePath,
    mime_type: m.mimeType,
    width: m.width,
    height: m.height,
    bytes: m.bytes,
    ...row(m),
  });
  if (error) {
    await supabase.storage.from("media").remove([m.storagePath]);
    return { ok: false, error: "Não foi possível registar a imagem." };
  }
  return { ok: true };
}

export async function updateMedia(id: string, raw: unknown): Promise<MediaResult> {
  const { supabase } = await requireAdmin();
  const parsed = metaSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  const { error } = await supabase.from("media").update(row(parsed.data)).eq("id", id);
  if (error) return { ok: false, error: "Não foi possível guardar." };
  updateTag(CONTENT_TAG);
  return { ok: true };
}

export async function deleteMedia(id: string): Promise<MediaResult> {
  const { supabase } = await requireAdmin();
  const { data: media } = await supabase.from("media").select("storage_path").eq("id", id).single();
  if (!media) return { ok: false, error: "Imagem não encontrada." };
  const { count } = await supabase
    .from("articles")
    .select("id", { count: "exact", head: true })
    .or(`featured_image_id.eq.${id},og_image_id.eq.${id}`);
  if ((count ?? 0) > 0) return { ok: false, error: `Imagem em uso em ${count} artigo(s). Remova-a primeiro.` };
  const { error } = await supabase.from("media").delete().eq("id", id);
  if (error) return { ok: false, error: "Não foi possível apagar." };
  await supabase.storage.from("media").remove([media.storage_path]);
  updateTag(CONTENT_TAG);
  return { ok: true };
}
