"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth/dal";
import { CONTENT_TAG } from "@/lib/content/articles";
import {
  articleInputSchema,
  publicationChange,
  publishChecklist,
  toArticleRow,
  type PublishAction,
} from "@/lib/admin/article-schema";
import { langs, type Lang } from "@/i18n/config";
import { categoryKeys, type CategoryKey } from "@/i18n/routes";

export type SaveResult =
  | { ok: true; updatedAt: string; status: string; publishedAt: string | null }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

const SNAPSHOT_COLUMNS =
  "lang, slug, category, title, subtitle, excerpt, content, author_id, featured_image_id, seo_title, meta_description, og_title, og_description, og_image_id, canonical_url, noindex, is_featured, needs_review, sources, faqs, related_tool_keys";

function randomSuffix() {
  return crypto.randomUUID().slice(0, 8);
}

function friendlyDbError(message: string, code?: string): string {
  if (code === "23505" && message.includes("lang_slug")) return "Já existe um artigo com este slug neste idioma.";
  if (code === "23505") return "Já existe uma versão neste idioma para este artigo.";
  if (code === "42501") return "Sem permissão. Inicie sessão novamente.";
  return "Não foi possível guardar. Tente novamente.";
}

async function snapshot(supabase: Awaited<ReturnType<typeof requireAdmin>>["supabase"], id: string, userId: string, note: string) {
  const { data } = await supabase.from("articles").select(SNAPSHOT_COLUMNS).eq("id", id).single();
  if (data) await supabase.from("article_revisions").insert({ article_id: id, snapshot: data, note, created_by: userId });
}

export async function createArticle(form: FormData) {
  const { supabase } = await requireAdmin();
  const lang = (langs as readonly string[]).includes(String(form.get("lang"))) ? (form.get("lang") as Lang) : "pt";
  const category = (categoryKeys as readonly string[]).includes(String(form.get("category")))
    ? (form.get("category") as CategoryKey)
    : "planning";
  const { data: group, error: gErr } = await supabase.from("translation_groups").insert({}).select("id").single();
  if (gErr || !group) throw new Error("Não foi possível criar o artigo.");
  const { data, error } = await supabase
    .from("articles")
    .insert({ translation_group_id: group.id, lang, category, title: lang === "pt" ? "Novo artigo" : "New article", slug: `rascunho-${randomSuffix()}` })
    .select("id")
    .single();
  if (error || !data) throw new Error("Não foi possível criar o artigo.");
  redirect(`/admin/articles/${data.id}`);
}

export async function saveArticle(raw: unknown, opts: { revision: boolean }): Promise<SaveResult> {
  const { supabase, userId } = await requireAdmin();
  const parsed = articleInputSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { ok: false, error: "Corrija os campos assinalados.", fieldErrors };
  }
  const input = parsed.data;

  const { data: current } = await supabase.from("articles").select("updated_at, status, published_at").eq("id", input.id).single();
  if (!current) return { ok: false, error: "Artigo não encontrado." };
  if (current.updated_at !== input.expectedUpdatedAt) {
    return { ok: false, error: "Este artigo foi alterado noutro separador ou sessão. Recarregue a página antes de guardar." };
  }

  if (opts.revision) await snapshot(supabase, input.id, userId, "Antes de guardar");

  const { data: updated, error } = await supabase
    .from("articles")
    .update(toArticleRow(input))
    .eq("id", input.id)
    .select("updated_at, status, published_at")
    .single();
  if (error || !updated) return { ok: false, error: friendlyDbError(error?.message ?? "", error?.code) };

  // Replace join tables.
  await supabase.from("article_tags").delete().eq("article_id", input.id);
  if (input.tagIds.length) await supabase.from("article_tags").insert(input.tagIds.map((tag_id) => ({ article_id: input.id, tag_id })));
  await supabase.from("related_articles").delete().eq("article_id", input.id);
  const related = input.relatedArticleIds.filter((r) => r !== input.id);
  if (related.length) await supabase.from("related_articles").insert(related.map((related_id, position) => ({ article_id: input.id, related_id, position })));
  await supabase.from("article_affiliate_links").delete().eq("article_id", input.id);
  if (input.affiliateLinkIds.length) {
    await supabase.from("article_affiliate_links").insert(input.affiliateLinkIds.map((affiliate_link_id) => ({ article_id: input.id, affiliate_link_id })));
  }

  if (updated.status === "published" || updated.status === "scheduled") updateTag(CONTENT_TAG);
  return { ok: true, updatedAt: updated.updated_at, status: updated.status, publishedAt: updated.published_at };
}

export async function changePublication(id: string, action: PublishAction): Promise<SaveResult> {
  const { supabase, userId } = await requireAdmin();
  const { data: current } = await supabase
    .from("articles")
    .select("status, published_at, title, excerpt, meta_description, featured_image_id, content, author_id")
    .eq("id", id)
    .single();
  if (!current) return { ok: false, error: "Artigo não encontrado." };

  if (action.type === "publish" || action.type === "schedule") {
    const blocking = publishChecklist({
      title: current.title,
      excerpt: current.excerpt,
      metaDescription: current.meta_description,
      featuredImageId: current.featured_image_id,
      content: current.content,
      authorId: current.author_id,
    }).filter((c) => c.blocking && !c.ok);
    if (blocking.length) return { ok: false, error: `Falta: ${blocking.map((b) => b.label).join(", ")}.` };
  }

  const change = publicationChange(current, action, new Date());
  if ("error" in change) return { ok: false, error: change.error };
  await snapshot(supabase, id, userId, `Estado: ${current.status} → ${change.status}`);
  const { data: updated, error } = await supabase.from("articles").update(change).eq("id", id).select("updated_at, status, published_at").single();
  if (error || !updated) return { ok: false, error: friendlyDbError(error?.message ?? "", error?.code) };
  updateTag(CONTENT_TAG);
  return { ok: true, updatedAt: updated.updated_at, status: updated.status, publishedAt: updated.published_at };
}

/** Publish every version in a translation group that is ready, together. */
export async function publishGroup(groupId: string): Promise<{ ok: boolean; message: string }> {
  const { supabase } = await requireAdmin();
  const { data: versions } = await supabase.from("articles").select("id, lang, status").eq("translation_group_id", groupId);
  const results: string[] = [];
  for (const v of versions ?? []) {
    if (v.status === "archived") continue;
    const r = await changePublication(v.id, { type: "publish", meaningfulUpdate: false });
    results.push(`${v.lang.toUpperCase()}: ${r.ok ? "publicado" : r.error}`);
  }
  return { ok: true, message: results.join(" · ") || "Nada para publicar." };
}

export async function duplicateArticle(id: string) {
  const { supabase } = await requireAdmin();
  const { data: source } = await supabase.from("articles").select(SNAPSHOT_COLUMNS).eq("id", id).single();
  if (!source) throw new Error("Artigo não encontrado.");
  const { data: group } = await supabase.from("translation_groups").insert({}).select("id").single();
  const { data, error } = await supabase
    .from("articles")
    .insert({ ...source, translation_group_id: group!.id, slug: `${source.slug}-copia-${randomSuffix()}`.slice(0, 120), title: `${source.title} (cópia)`, is_featured: false, status: "draft" })
    .select("id")
    .single();
  if (error || !data) throw new Error("Não foi possível duplicar.");
  redirect(`/admin/articles/${data.id}`);
}

/** Create the other-language version as an independent draft for editorial adaptation. */
export async function createTranslation(id: string) {
  const { supabase } = await requireAdmin();
  const { data: source } = await supabase.from("articles").select(`translation_group_id, ${SNAPSHOT_COLUMNS}`).eq("id", id).single();
  if (!source) throw new Error("Artigo não encontrado.");
  const target: Lang = source.lang === "pt" ? "en" : "pt";
  const { data: existing } = await supabase.from("articles").select("id").eq("translation_group_id", source.translation_group_id).eq("lang", target).maybeSingle();
  if (existing) redirect(`/admin/articles/${existing.id}`);
  const { data, error } = await supabase
    .from("articles")
    .insert({
      ...source,
      lang: target,
      slug: `${target === "pt" ? "rascunho" : "draft"}-${randomSuffix()}`,
      title: `[${target.toUpperCase()}] ${source.title}`,
      status: "draft",
      is_featured: false,
      needs_review: true,
      seo_title: null,
      meta_description: null,
      og_title: null,
      og_description: null,
    })
    .select("id")
    .single();
  if (error || !data) throw new Error("Não foi possível criar a tradução.");
  redirect(`/admin/articles/${data.id}`);
}

export async function restoreRevision(revisionId: string) {
  const { supabase, userId } = await requireAdmin();
  const { data: rev } = await supabase.from("article_revisions").select("article_id, snapshot").eq("id", revisionId).single();
  if (!rev) throw new Error("Revisão não encontrada.");
  await snapshot(supabase, rev.article_id, userId, "Antes de restaurar revisão");
  // Never restore language or translation group: only editorial fields.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { lang, ...fields } = rev.snapshot as Record<string, unknown>;
  const { data: updated, error } = await supabase.from("articles").update(fields).eq("id", rev.article_id).select("status").single();
  if (error) throw new Error(friendlyDbError(error.message, error.code));
  if (updated?.status === "published" || updated?.status === "scheduled") updateTag(CONTENT_TAG);
  redirect(`/admin/articles/${rev.article_id}`);
}

export async function markReviewed(id: string): Promise<SaveResult> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("articles")
    .update({ last_reviewed_at: new Date().toISOString(), needs_review: false })
    .eq("id", id)
    .select("updated_at, status, published_at")
    .single();
  if (error || !data) return { ok: false, error: "Não foi possível marcar como revisto." };
  return { ok: true, updatedAt: data.updated_at, status: data.status, publishedAt: data.published_at };
}
