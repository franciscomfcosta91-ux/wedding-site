"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/dal";
import { CONTENT_TAG } from "@/lib/content/articles";
import { slugSchema } from "@/lib/admin/article-schema";
import { richDocSchema } from "@/lib/content/rich-text";
import { validateCheckoutUrl } from "@/lib/checkout";

const schema = z.object({
  lang: z.enum(["pt", "en"]),
  slug: slugSchema,
  title: z.string().trim().min(1, "Título obrigatório").max(200),
  excerpt: z.string().trim().max(500),
  description: richDocSchema,
  priceLabel: z.string().trim().max(60),
  checkoutUrl: z.string().trim().max(2000).refine((u) => u === "" || validateCheckoutUrl(u) !== undefined, "O link de compra tem de ser https e do fornecedor de checkout configurado."),
  fileFormat: z.string().trim().max(100),
  coverImageId: z.string().trim(),
  seoTitle: z.string().trim().max(70),
  metaDescription: z.string().trim().max(170),
  isFeatured: z.boolean(),
  status: z.enum(["draft", "published", "archived"]),
});

export type ProductResult = { ok: true; id: string } | { ok: false; error: string };

export async function saveProduct(id: string | null, raw: unknown): Promise<ProductResult> {
  const { supabase } = await requireAdmin();
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  const v = parsed.data;
  if (v.status === "published" && !v.checkoutUrl) return { ok: false, error: "Um produto publicado precisa de link de compra." };

  let publishedAt: string | null = null;
  if (id) {
    const { data: cur } = await supabase.from("products").select("published_at").eq("id", id).single();
    publishedAt = cur?.published_at ?? null;
  }
  if (v.status === "published" && !publishedAt) publishedAt = new Date().toISOString();

  const row = {
    lang: v.lang,
    slug: v.slug,
    title: v.title,
    excerpt: v.excerpt,
    description: v.description,
    price_label: v.priceLabel || null,
    checkout_url: v.checkoutUrl || null,
    file_format: v.fileFormat || null,
    cover_image_id: /^[0-9a-f-]{36}$/.test(v.coverImageId) ? v.coverImageId : null,
    seo_title: v.seoTitle || null,
    meta_description: v.metaDescription || null,
    is_featured: v.isFeatured,
    status: v.status,
    published_at: publishedAt,
  };

  let result;
  if (id) {
    result = await supabase.from("products").update(row).eq("id", id).select("id").single();
  } else {
    const { data: group } = await supabase.from("translation_groups").insert({}).select("id").single();
    result = await supabase.from("products").insert({ ...row, translation_group_id: group!.id }).select("id").single();
  }
  if (result.error || !result.data) {
    return { ok: false, error: result.error?.code === "23505" ? "Já existe um produto com este slug neste idioma." : "Não foi possível guardar." };
  }
  updateTag(CONTENT_TAG);
  return { ok: true, id: result.data.id };
}

export async function createProductTranslation(id: string) {
  const { supabase } = await requireAdmin();
  const { data: p } = await supabase.from("products").select("*").eq("id", id).single();
  if (!p) throw new Error("Produto não encontrado.");
  const target = p.lang === "pt" ? "en" : "pt";
  const { data: existing } = await supabase.from("products").select("id").eq("translation_group_id", p.translation_group_id).eq("lang", target).maybeSingle();
  if (existing) redirect(`/admin/products/${existing.id}`);
  const { data } = await supabase
    .from("products")
    .insert({
      translation_group_id: p.translation_group_id,
      lang: target,
      slug: `${p.slug}-${target}`.slice(0, 120),
      title: `[${target.toUpperCase()}] ${p.title}`,
      excerpt: p.excerpt,
      description: p.description,
      price_label: p.price_label,
      checkout_url: p.checkout_url,
      file_format: p.file_format,
      cover_image_id: p.cover_image_id,
      status: "draft",
    })
    .select("id")
    .single();
  redirect(`/admin/products/${data!.id}`);
}
