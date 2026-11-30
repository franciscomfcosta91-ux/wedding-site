"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/dal";
import { CONTENT_TAG } from "@/lib/content/articles";
import { slugSchema } from "@/lib/admin/article-schema";
import { richDocSchema } from "@/lib/content/rich-text";
import { validateCheckoutUrl } from "@/lib/checkout";
import { productCategories } from "@/lib/content/product-categories";
import { toolKeys } from "@/i18n/routes";

const lines = z.array(z.string().trim().min(1).max(300)).max(30);
const uuid = z.uuid();

const schema = z
  .object({
    lang: z.enum(["pt", "en"]),
    slug: slugSchema,
    title: z.string().trim().min(1, "Título obrigatório").max(200),
    excerpt: z.string().trim().max(500),
    description: richDocSchema,
    category: z.enum(productCategories).nullable(),
    suggestedPrice: z.number().min(0).max(10000).nullable(),
    currency: z.enum(["EUR", "GBP", "USD"]).nullable(),
    checkoutUrl: z.string().trim().max(2000).refine((u) => u === "" || validateCheckoutUrl(u) !== undefined, "O link de compra tem de ser https e do fornecedor de checkout configurado."),
    checkoutProvider: z.string().regex(/^[a-z0-9-]+$/),
    fileFormat: z.string().trim().max(100),
    features: lines,
    includedFiles: lines,
    benefits: lines,
    compatibility: z.string().trim().max(2000),
    instructions: z.string().trim().max(4000),
    faqs: z.array(z.object({ question: z.string().trim().min(1).max(300), answer: z.string().trim().min(1).max(2000) })).max(20),
    supportedLanguages: z.array(z.enum(["pt", "en"])).max(2),
    displayOrder: z.number().int().min(0).max(1000),
    relatedToolKeys: z.array(z.enum(toolKeys)).max(6),
    coverImageId: uuid.nullable(),
    previewImageIds: z.array(uuid).max(12),
    relatedArticleIds: z.array(uuid).max(10),
    relatedProductIds: z.array(uuid).max(6),
    seoTitle: z.string().trim().max(70),
    metaDescription: z.string().trim().max(170),
    isFeatured: z.boolean(),
    status: z.enum(["draft", "published", "archived"]),
  })
  .refine((v) => (v.suggestedPrice === null) === (v.currency === null), { message: "Indique preço e moeda em conjunto.", path: ["currency"] });

export type ProductResult = { ok: true; id: string } | { ok: false; error: string };

export async function saveProduct(id: string | null, raw: unknown): Promise<ProductResult> {
  const { supabase, userId } = await requireAdmin();
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Dados inválidos" };
  const v = parsed.data;
  if (v.status === "published" && !v.checkoutUrl) return { ok: false, error: "Só pode publicar um produto que esteja realmente à venda (falta o link de compra)." };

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
    category: v.category,
    suggested_price: v.suggestedPrice,
    currency: v.currency,
    checkout_url: v.checkoutUrl || null,
    checkout_provider: v.checkoutProvider,
    file_format: v.fileFormat || null,
    features: v.features,
    included_files: v.includedFiles,
    benefits: v.benefits,
    compatibility: v.compatibility || null,
    instructions: v.instructions || null,
    faqs: v.faqs,
    supported_languages: v.supportedLanguages,
    display_order: v.displayOrder,
    related_tool_keys: v.relatedToolKeys,
    cover_image_id: v.coverImageId,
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
  const pid = result.data.id;
  await supabase.from("product_media").delete().eq("product_id", pid);
  if (v.previewImageIds.length) await supabase.from("product_media").insert(v.previewImageIds.map((media_id, position) => ({ product_id: pid, media_id, position })));
  await supabase.from("product_related_articles").delete().eq("product_id", pid);
  if (v.relatedArticleIds.length) await supabase.from("product_related_articles").insert(v.relatedArticleIds.map((article_id) => ({ product_id: pid, article_id })));
  await supabase.from("product_related_products").delete().eq("product_id", pid);
  const relatedProducts = v.relatedProductIds.filter((r) => r !== pid);
  if (relatedProducts.length) await supabase.from("product_related_products").insert(relatedProducts.map((related_id) => ({ product_id: pid, related_id })));
  await supabase.from("audit_log").insert({ actor: userId, action: id ? "update" : "create", entity: "product", entity_id: pid, details: { status: v.status } });

  updateTag(CONTENT_TAG);
  return { ok: true, id: pid };
}

export async function createProductTranslation(id: string) {
  const { supabase } = await requireAdmin();
  const { data: p } = await supabase.from("products").select("*").eq("id", id).single();
  if (!p) throw new Error("Produto não encontrado.");
  const target = p.lang === "pt" ? "en" : "pt";
  const { data: existing } = await supabase.from("products").select("id").eq("translation_group_id", p.translation_group_id).eq("lang", target).maybeSingle();
  if (existing) redirect(`/admin/products/${existing.id}`);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { id: _id, created_at, updated_at, published_at, ...copy } = p;
  const { data } = await supabase
    .from("products")
    .insert({ ...copy, lang: target, slug: `${p.slug}-${target}`.slice(0, 120), title: `[${target.toUpperCase()}] ${p.title}`, status: "draft", published_at: null, is_featured: false, seo_title: null, meta_description: null })
    .select("id")
    .single();
  redirect(`/admin/products/${data!.id}`);
}
