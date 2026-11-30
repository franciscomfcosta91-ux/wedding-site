import { z } from "zod";
import { categoryKeys, toolKeys } from "@/i18n/routes";
import { langs } from "@/i18n/config";
import { richDocSchema, readingMinutes, safeHref, type RichNode } from "@/lib/content/rich-text";

export const slugSchema = z
  .string()
  .trim()
  .min(1, "Slug obrigatório")
  .max(120)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use apenas letras minúsculas, números e hífenes")
  .refine((s) => !/^(pagina|page)-\d+$/.test(s), "Slug reservado para paginação")
  .refine((s) => s !== "__placeholder__", "Slug reservado");

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === "" ? null : v))
    .nullable();

export const sourceSchema = z.object({
  title: z.string().trim().min(1).max(300),
  publishedAt: z.string().trim().max(20).optional(),
  accessedAt: z.string().trim().max(20).optional(),
  notes: z.string().trim().max(500).optional(),
  url: z
    .string()
    .trim()
    .max(2000)
    .refine((u) => u === "" || /^https?:\/\//.test(u), "URL inválido")
    .optional(),
  publisher: z.string().trim().max(200).optional(),
});

export const faqSchema = z.object({
  question: z.string().trim().min(1).max(300),
  answer: z.string().trim().min(1).max(3000),
});

export const articleInputSchema = z.object({
  id: z.uuid(),
  /** updated_at the editor loaded; used for optimistic concurrency. */
  expectedUpdatedAt: z.string(),
  lang: z.enum(langs),
  slug: slugSchema,
  category: z.enum(categoryKeys),
  title: z.string().trim().min(1, "Título obrigatório").max(200),
  subtitle: optionalText(300),
  excerpt: z.string().trim().max(500),
  content: richDocSchema,
  authorId: z.uuid().nullable(),
  featuredImageId: z.uuid().nullable(),
  seoTitle: optionalText(70),
  metaDescription: optionalText(170),
  ogTitle: optionalText(100),
  ogDescription: optionalText(200),
  ogImageId: z.uuid().nullable(),
  canonicalUrl: optionalText(500).refine((u) => u === null || /^https:\/\//.test(u), "Canonical deve ser https://"),
  noindex: z.boolean(),
  isFeatured: z.boolean(),
  adsDisabled: z.boolean(),
  needsReview: z.boolean(),
  sources: z.array(sourceSchema).max(50),
  faqs: z.array(faqSchema).max(30),
  relatedToolKeys: z.array(z.enum(toolKeys)).max(6),
  tagIds: z.array(z.uuid()).max(30),
  relatedArticleIds: z.array(z.uuid()).max(6),
  affiliateLinkIds: z.array(z.uuid()).max(50),
});
export type ArticleInput = z.infer<typeof articleInputSchema>;

/** Commercial content detection drives the automatic disclosure banner. */
export function containsAffiliateContent(doc: RichNode): boolean {
  if (doc.type === "affiliateBlock") return true;
  if (doc.marks?.some((m) => m.type === "link" && m.attrs?.rel === "sponsored")) return true;
  return (doc.content ?? []).some(containsAffiliateContent);
}

/** Collect URLs that would be dropped at render time, so the editor can warn. */
export function invalidLinks(doc: RichNode): string[] {
  const out: string[] = [];
  const walk = (n: RichNode) => {
    for (const m of n.marks ?? []) {
      if (m.type === "link" && !safeHref(m.attrs?.href)) out.push(String(m.attrs?.href ?? ""));
    }
    if (n.type === "image" && !safeHref(n.attrs?.src)) out.push(String(n.attrs?.src ?? ""));
    (n.content ?? []).forEach(walk);
  };
  walk(doc);
  return out;
}

export function toArticleRow(input: ArticleInput) {
  return {
    lang: input.lang,
    slug: input.slug,
    category: input.category,
    title: input.title,
    subtitle: input.subtitle,
    excerpt: input.excerpt,
    content: input.content,
    author_id: input.authorId,
    featured_image_id: input.featuredImageId,
    seo_title: input.seoTitle,
    meta_description: input.metaDescription,
    og_title: input.ogTitle,
    og_description: input.ogDescription,
    og_image_id: input.ogImageId,
    canonical_url: input.canonicalUrl,
    noindex: input.noindex,
    is_featured: input.isFeatured,
    ads_disabled: input.adsDisabled,
    needs_review: input.needsReview,
    sources: input.sources,
    faqs: input.faqs,
    related_tool_keys: input.relatedToolKeys,
    reading_minutes: readingMinutes(input.content),
    has_affiliate_links: containsAffiliateContent(input.content) || input.affiliateLinkIds.length > 0,
  };
}

export type PublishAction =
  | { type: "publish"; meaningfulUpdate: boolean }
  | { type: "schedule"; at: string }
  | { type: "unpublish" }
  | { type: "archive" };

/** Compute the status columns for a publication action. Pure for testing. */
export function publicationChange(
  current: { status: string; published_at: string | null },
  action: PublishAction,
  now: Date,
): { status: "draft" | "scheduled" | "published" | "archived"; published_at: string | null; content_updated_at?: string } | { error: string } {
  switch (action.type) {
    case "publish": {
      const firstPublication = current.status !== "published" || !current.published_at;
      const publishedAt = firstPublication ? now.toISOString() : current.published_at!;
      return {
        status: "published",
        published_at: publishedAt,
        ...(action.meaningfulUpdate && !firstPublication ? { content_updated_at: now.toISOString() } : {}),
      };
    }
    case "schedule": {
      const at = new Date(action.at);
      if (Number.isNaN(at.getTime())) return { error: "Data de agendamento inválida" };
      if (at.getTime() <= now.getTime()) return { error: "A data de agendamento tem de ser no futuro" };
      return { status: "scheduled", published_at: at.toISOString() };
    }
    case "unpublish":
      return { status: "draft", published_at: current.published_at };
    case "archive":
      return { status: "archived", published_at: current.published_at };
  }
}

/** Readiness checks shown before publishing (not all are blocking). */
export function publishChecklist(input: Pick<ArticleInput, "title" | "excerpt" | "metaDescription" | "featuredImageId" | "content" | "authorId">) {
  return [
    { key: "title", ok: input.title.length > 0, blocking: true, label: "Título" },
    { key: "content", ok: (input.content.content?.length ?? 0) > 0, blocking: true, label: "Conteúdo" },
    { key: "excerpt", ok: input.excerpt.length >= 50, blocking: false, label: "Resumo (≥ 50 caracteres)" },
    { key: "meta", ok: (input.metaDescription?.length ?? 0) >= 70, blocking: false, label: "Meta description (≥ 70 caracteres)" },
    { key: "image", ok: input.featuredImageId !== null, blocking: false, label: "Imagem de destaque" },
    { key: "author", ok: input.authorId !== null, blocking: false, label: "Autor" },
  ];
}
