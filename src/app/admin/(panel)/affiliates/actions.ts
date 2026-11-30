"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/dal";
import { CONTENT_TAG } from "@/lib/content/articles";
import { validateAffiliateUrl } from "@/lib/affiliates";

const schema = z
  .object({
    internalLabel: z.string().trim().min(1, "Etiqueta interna obrigatória").max(200),
    provider: z.string().trim().regex(/^[a-z0-9-]+$/, "Fornecedor inválido"),
    itemName: z.string().trim().min(1, "Nome obrigatório").max(300),
    descriptionPt: z.string().trim().max(1000),
    descriptionEn: z.string().trim().max(1000),
    destinationUrl: z.string().trim().max(2000).refine((u) => u === "" || /^https:\/\//.test(u), "URL de destino inválido"),
    affiliateUrl: z.string().trim().max(2000),
    market: z.string().trim().max(20),
    lang: z.enum(["", "pt", "en"]),
    imageId: z.string().trim(),
    imageLicense: z.string().trim().max(300),
    lastCheckedAt: z.string().trim(),
    isActive: z.boolean(),
  })
  .refine((v) => validateAffiliateUrl(v.provider, v.affiliateUrl) !== undefined, {
    path: ["affiliateUrl"],
    message: "O URL de afiliado tem de usar https e pertencer ao domínio do fornecedor.",
  });

export type AffiliateFormState = { error?: string };

function fromForm(form: FormData) {
  const s = (k: string) => String(form.get(k) ?? "");
  return {
    internalLabel: s("internalLabel"),
    provider: s("provider"),
    itemName: s("itemName"),
    descriptionPt: s("descriptionPt"),
    descriptionEn: s("descriptionEn"),
    destinationUrl: s("destinationUrl"),
    affiliateUrl: s("affiliateUrl"),
    market: s("market"),
    lang: s("lang"),
    imageId: s("imageId"),
    imageLicense: s("imageLicense"),
    lastCheckedAt: s("lastCheckedAt"),
    isActive: form.get("isActive") === "on",
  };
}

export async function saveAffiliate(id: string | null, _prev: AffiliateFormState, form: FormData): Promise<AffiliateFormState> {
  const { supabase } = await requireAdmin();
  const parsed = schema.safeParse(fromForm(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  const v = parsed.data;
  const row = {
    internal_label: v.internalLabel,
    provider: v.provider,
    item_name: v.itemName,
    description_pt: v.descriptionPt || null,
    description_en: v.descriptionEn || null,
    destination_url: v.destinationUrl || null,
    affiliate_url: v.affiliateUrl,
    market: v.market || null,
    lang: v.lang || null,
    image_id: /^[0-9a-f-]{36}$/.test(v.imageId) ? v.imageId : null,
    image_license: v.imageLicense || null,
    last_checked_at: v.lastCheckedAt ? new Date(v.lastCheckedAt).toISOString() : null,
    is_active: v.isActive,
  };
  const result = id
    ? await supabase.from("affiliate_links").update(row).eq("id", id).select("id").single()
    : await supabase.from("affiliate_links").insert(row).select("id").single();
  if (result.error) return { error: "Não foi possível guardar." };
  updateTag(CONTENT_TAG);
  redirect("/admin/affiliates");
}

export async function markChecked(id: string) {
  const { supabase } = await requireAdmin();
  await supabase.from("affiliate_links").update({ last_checked_at: new Date().toISOString() }).eq("id", id);
  redirect("/admin/affiliates");
}
