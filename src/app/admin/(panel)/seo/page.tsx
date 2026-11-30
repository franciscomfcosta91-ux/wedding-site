import Link from "next/link";
import { requireAdmin } from "@/lib/auth/dal";
import { href } from "@/i18n/routes";
import { analyseSeo, checkLabels, type HealthArticle, type Issue } from "@/lib/admin/seo-health";
import type { RoutingSnapshot } from "@/lib/routing/route-check";
import { Card, PageHeader } from "@/components/admin/ui";

export const instant = false;

const severityLabel = { high: "Alta", medium: "Média", low: "Baixa" } as const;

export default async function SeoHealthPage() {
  const { supabase } = await requireAdmin();
  const now = new Date();
  const [articlesRes, historyRes, productsRes, authorsRes, redirectsRes, relatedRes, mediaRes] = await Promise.all([
    supabase.from("articles").select("id, lang, slug, category, title, status, translation_group_id, seo_title, meta_description, excerpt, canonical_url, noindex, author_id, featured_image_id, published_at, last_reviewed_at, content, faqs").neq("status", "archived").limit(5000),
    supabase.from("article_slug_history").select("lang, slug, article:articles(slug, category, status)"),
    supabase.from("products").select("lang, slug, status"),
    supabase.from("authors").select("slug"),
    supabase.from("redirects").select("from_path, to_path"),
    supabase.from("related_articles").select("related_id"),
    supabase.from("media").select("id", { count: "exact", head: true }).or("alt_pt.eq.,alt_en.eq."),
  ]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rows = (articlesRes.data ?? []) as any[];
  const articles: HealthArticle[] = rows.map((r) => ({
    id: r.id, lang: r.lang, slug: r.slug, category: r.category, title: r.title, status: r.status, translationGroupId: r.translation_group_id,
    seoTitle: r.seo_title, metaDescription: r.meta_description, excerpt: r.excerpt, canonicalUrl: r.canonical_url, noindex: r.noindex,
    authorId: r.author_id, featuredImageId: r.featured_image_id, publishedAt: r.published_at, lastReviewedAt: r.last_reviewed_at,
    content: r.content, faqs: Array.isArray(r.faqs) ? r.faqs : [],
  }));
  const isLive = (a: HealthArticle) => a.status === "published" || (a.status === "scheduled" && !!a.publishedAt && new Date(a.publishedAt) <= now);

  const snapshot: RoutingSnapshot = {
    articles: new Map(articles.filter(isLive).map((a) => [`${a.lang}/${a.slug}`, a.category])),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    slugHistory: new Map(((historyRes.data ?? []) as any[]).filter((h) => h.article?.status === "published").map((h) => [`${h.lang}/${h.slug}`, { slug: h.article.slug, category: h.article.category }])),
    products: new Set((productsRes.data ?? []).filter((p) => p.status === "published").map((p) => `${p.lang}/${p.slug}`)),
    authors: new Set((authorsRes.data ?? []).map((a) => a.slug)),
    redirects: new Map((redirectsRes.data ?? []).map((r) => [r.from_path, { to: r.to_path, permanent: true }])),
  };
  const draftPaths = new Set(articles.filter((a) => !isLive(a)).map((a) => href(a.lang, { kind: "article", category: a.category, slug: a.slug })));

  const issues = analyseSeo({
    articles,
    snapshot,
    draftPaths,
    redirects: (redirectsRes.data ?? []).map((r) => ({ from: r.from_path, to: r.to_path })),
    relatedTargets: new Set((relatedRes.data ?? []).map((r) => r.related_id)),
    mediaMissingAlt: mediaRes.count ?? 0,
    now,
  });

  const byCheck = new Map<string, Issue[]>();
  for (const i of issues) byCheck.set(i.check, [...(byCheck.get(i.check) ?? []), i]);
  const order = Object.keys(checkLabels);
  const live = articles.filter(isLive);
  const indexable = live.filter((a) => !a.noindex).length;

  return (
    <>
      <PageHeader title="Saúde SEO" description="Diagnóstico orientativo. Não é uma pontuação nem garantia de posicionamento." />
      <dl className="mb-6 grid gap-3 sm:grid-cols-4">
        <div className="border border-border bg-white p-4"><dt className="text-sm text-muted">Artigos publicados</dt><dd className="font-display text-3xl">{live.length}</dd></div>
        <div className="border border-border bg-white p-4"><dt className="text-sm text-muted">Elegíveis para o sitemap</dt><dd className="font-display text-3xl">{indexable}</dd></div>
        <div className="border border-border bg-white p-4"><dt className="text-sm text-muted">Problemas altos</dt><dd className="font-display text-3xl">{issues.filter((i) => i.severity === "high").length}</dd></div>
        <div className="border border-border bg-white p-4"><dt className="text-sm text-muted">Total de avisos</dt><dd className="font-display text-3xl">{issues.length}</dd></div>
      </dl>
      {issues.length === 0 && <p className="text-muted">Sem problemas detetados.</p>}
      <div className="space-y-4">
        {order.filter((c) => byCheck.has(c)).map((c) => {
          const list = byCheck.get(c)!;
          return (
            <Card key={c} title={`${checkLabels[c]} (${list.length}) · prioridade ${severityLabel[list[0].severity]}`}>
              <ul className="divide-y divide-border text-sm">
                {list.slice(0, 50).map((i, n) => (
                  <li key={n} className="py-2">
                    {i.articleId ? <Link className="link" href={`/admin/articles/${i.articleId}`}>{i.title}</Link> : <span className="font-medium">{i.title}</span>}
                    <span className="block text-muted">{i.detail}</span>
                  </li>
                ))}
              </ul>
              {list.length > 50 && <p className="mt-2 text-xs text-muted">+{list.length - 50} mais.</p>}
            </Card>
          );
        })}
      </div>
      <Card title="Dados estruturados" className="mt-6">
        <p className="text-sm text-muted">São gerados automaticamente (Article, BreadcrumbList, FAQPage, WebSite, WebApplication, Product/Offer apenas com preço real). Valide páginas representativas no Teste de Resultados Avançados da Google e no validador Schema.org depois do lançamento.</p>
      </Card>
    </>
  );
}
