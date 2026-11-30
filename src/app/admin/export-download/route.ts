import { requireAdmin } from "@/lib/auth/dal";
import { toCsv } from "@/lib/tools/csv";
import { docToMarkdown, yamlString } from "@/lib/admin/export";
import type { RichNode } from "@/lib/content/rich-text";

/**
 * Administrator content export. Never includes auth data, secrets, AI logs
 * or audit logs. Authorised server-side; responses are never cached.
 */
const ENTITIES = {
  articles: "id, translation_group_id, lang, slug, category, title, subtitle, excerpt, status, published_at, content_updated_at, last_reviewed_at, seo_title, meta_description, og_title, og_description, canonical_url, noindex, has_affiliate_links, is_featured, sources, faqs, related_tool_keys, content, created_at, updated_at",
  products: "id, translation_group_id, lang, slug, title, excerpt, category, suggested_price, currency, checkout_url, checkout_provider, file_format, features, included_files, benefits, compatibility, instructions, faqs, supported_languages, display_order, related_tool_keys, status, published_at, seo_title, meta_description, description, created_at, updated_at",
  affiliate_links: "*",
  redirects: "*",
  article_slug_history: "*",
  related_articles: "*",
  article_tags: "*",
  tags: "*",
  article_affiliate_links: "*",
  product_related_articles: "*",
  product_related_products: "*",
  editorial_backlog: "*",
  authors: "*",
  media: "id, storage_path, mime_type, width, height, bytes, alt_pt, alt_en, caption_pt, caption_en, credit, license, copyright_owner, source_url, category, created_at",
} as const;
type Entity = keyof typeof ENTITIES;

function stamp() {
  return new Date().toISOString().slice(0, 10);
}

function file(body: string, name: string, type: string) {
  return new Response(body, {
    headers: { "Content-Type": `${type}; charset=utf-8`, "Content-Disposition": `attachment; filename="${name}"`, "Cache-Control": "private, no-store" },
  });
}

export async function GET(request: Request) {
  const { supabase } = await requireAdmin();
  const url = new URL(request.url);
  const format = url.searchParams.get("format");

  if (format === "json") {
    const out: Record<string, unknown> = { exportedAt: new Date().toISOString(), version: 1 };
    for (const [entity, cols] of Object.entries(ENTITIES)) {
      const { data } = await supabase.from(entity).select(cols).limit(20000);
      out[entity] = data ?? [];
    }
    return file(JSON.stringify(out, null, 2), `content-export-${stamp()}.json`, "application/json");
  }

  if (format === "csv") {
    const entity = url.searchParams.get("entity") as Entity;
    if (!(entity in ENTITIES)) return new Response("Bad request", { status: 400 });
    const { data } = await supabase.from(entity).select(ENTITIES[entity]).limit(20000);
    const rows = (data ?? []) as unknown as Array<Record<string, unknown>>;
    const cols = rows[0] ? Object.keys(rows[0]).filter((c) => c !== "content" && c !== "description") : [];
    const csv = toCsv([cols, ...rows.map((r) => cols.map((c) => (typeof r[c] === "object" && r[c] !== null ? JSON.stringify(r[c]) : (r[c] as string | number | null))))]);
    return file(csv, `${entity}-${stamp()}.csv`, "text/csv");
  }

  if (format === "markdown") {
    const { data } = await supabase.from("articles").select(ENTITIES.articles).order("lang").order("slug").limit(20000);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const md = ((data ?? []) as any[])
      .map((a) =>
        [
          "---",
          ...["id", "translation_group_id", "lang", "slug", "category", "title", "status", "published_at", "content_updated_at", "seo_title", "meta_description"].map((k) => `${k}: ${yamlString(a[k])}`),
          `sources: ${yamlString(a.sources)}`,
          "---",
          "",
          `# ${a.title}`,
          "",
          a.subtitle ? `*${a.subtitle}*\n` : "",
          docToMarkdown(a.content as RichNode),
        ].join("\n"),
      )
      .join("\n\n<!-- next article -->\n\n");
    return file(md, `articles-${stamp()}.md`, "text/markdown");
  }

  return new Response("Bad request", { status: 400 });
}
