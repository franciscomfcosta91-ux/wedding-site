import Link from "next/link";
import { requireAdmin } from "@/lib/auth/dal";
import { reviewCutoffIso } from "@/lib/admin/dates";
import { Card, PageHeader, StatusBadge, formatDateTime } from "@/components/admin/ui";

export const instant = false;

export default async function Dashboard() {
  const { supabase } = await requireAdmin();
  const reviewCutoff = reviewCutoffIso();

  const count = async (build: (q: ReturnType<typeof supabase.from>) => PromiseLike<{ count: number | null }>) =>
    (await build(supabase.from("articles"))).count ?? 0;

  const [total, published, drafts, scheduled, needsReview, groupsRes, recent, affiliatesToCheck, products] = await Promise.all([
    count((q) => q.select("id", { count: "exact", head: true })),
    count((q) => q.select("id", { count: "exact", head: true }).eq("status", "published")),
    count((q) => q.select("id", { count: "exact", head: true }).eq("status", "draft")),
    count((q) => q.select("id", { count: "exact", head: true }).eq("status", "scheduled")),
    count((q) => q.select("id", { count: "exact", head: true }).or(`needs_review.eq.true,last_reviewed_at.lt.${reviewCutoff}`)),
    supabase.from("articles").select("translation_group_id, lang").neq("status", "archived"),
    supabase.from("articles").select("id, title, lang, status, updated_at").order("updated_at", { ascending: false }).limit(8),
    supabase.from("affiliate_links").select("id", { count: "exact", head: true }).eq("is_active", true).or(`last_checked_at.is.null,last_checked_at.lt.${reviewCutoff}`),
    supabase.from("products").select("id", { count: "exact", head: true }),
  ]);

  const langsByGroup = new Map<string, Set<string>>();
  for (const r of groupsRes.data ?? []) {
    langsByGroup.set(r.translation_group_id, (langsByGroup.get(r.translation_group_id) ?? new Set()).add(r.lang));
  }
  const missingTranslations = [...langsByGroup.values()].filter((s) => s.size < 2).length;

  const stats = [
    { label: "Total de artigos", value: total, href: "/admin/articles" },
    { label: "Publicados", value: published, href: "/admin/articles?status=published" },
    { label: "Rascunhos", value: drafts, href: "/admin/articles?status=draft" },
    { label: "Agendados", value: scheduled, href: "/admin/articles?status=scheduled" },
    { label: "Traduções em falta", value: missingTranslations, href: "/admin/articles?filter=missing-translation" },
    { label: "A precisar de revisão", value: needsReview, href: "/admin/articles?filter=review" },
    { label: "Links de afiliados a verificar", value: affiliatesToCheck.count ?? 0, href: "/admin/affiliates?filter=check" },
    { label: "Produtos digitais", value: products.count ?? 0, href: "/admin/products" },
  ];

  const aiConfigured = Boolean(process.env.AI_API_KEY);
  const analyticsConfigured = Boolean(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID);

  return (
    <>
      <PageHeader title="Painel" description="Dados reais da base de dados." actions={<Link className="btn btn-primary" href="/admin/articles/new">Novo artigo</Link>} />
      <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="border border-border bg-white p-4 hover:border-charcoal">
            <dt className="text-sm text-muted">{s.label}</dt>
            <dd className="mt-1 font-display text-4xl">{s.value}</dd>
          </Link>
        ))}
      </dl>
      <div className="mt-6 grid gap-6 lg:grid-cols-[2fr_1fr]">
        <Card title="Atualizados recentemente">
          {(recent.data ?? []).length === 0 ? (
            <p className="text-sm text-muted">Ainda não há artigos.</p>
          ) : (
            <ul className="divide-y divide-border">
              {(recent.data ?? []).map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <Link className="link truncate" href={`/admin/articles/${a.id}`}>{a.title}</Link>
                  <span className="flex shrink-0 items-center gap-2 text-muted">
                    <span className="uppercase">{a.lang}</span>
                    <StatusBadge status={a.status} />
                    {formatDateTime(a.updated_at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Integrações">
          <ul className="space-y-2 text-sm">
            <li>Analítica: {analyticsConfigured ? "configurada (os dados estão na própria ferramenta)" : <span className="text-muted">não configurada</span>}</li>
            <li>Assistente de IA: {aiConfigured ? "configurado" : <span className="text-muted">não configurado</span>}</li>
            <li>AdSense: {process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID ? "configurado" : <span className="text-muted">não configurado</span>}</li>
          </ul>
          <p className="mt-3 text-xs text-muted">Este painel não apresenta métricas de tráfego: não inventamos números sem uma integração ligada.</p>
        </Card>
      </div>
    </>
  );
}
