import { requireAdmin } from "@/lib/auth/dal";
import { href } from "@/i18n/routes";
import { Card, PageHeader, formatDateTime } from "@/components/admin/ui";
import { RedirectForm } from "@/components/admin/RedirectForm";
import { deleteRedirect } from "./actions";

export const instant = false;

export default async function RedirectsPage() {
  const { supabase } = await requireAdmin();
  const [{ data: manual }, { data: history }] = await Promise.all([
    supabase.from("redirects").select("id, from_path, to_path, created_at").order("created_at", { ascending: false }),
    supabase.from("article_slug_history").select("lang, slug, created_at, article:articles(slug, category, title)").order("created_at", { ascending: false }).limit(200),
  ]);
  return (
    <>
      <PageHeader title="Redirecionamentos" description="Redirecionamentos permanentes (308, equivalente a 301 para motores de busca). Aplicados antes de a página ser gerada. As mudanças demoram até 5 minutos a propagar." />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Novo redirecionamento">
          <RedirectForm />
          <p className="mt-3 text-xs text-muted">Use para conteúdo removido ou consolidado e para categorias antigas. Slugs de artigos alterados são tratados automaticamente.</p>
        </Card>
        <Card title={`Manuais (${manual?.length ?? 0})`}>
          {(manual ?? []).length === 0 ? <p className="text-sm text-muted">Nenhum.</p> : (
            <ul className="divide-y divide-border text-sm">
              {(manual ?? []).map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-2 py-2">
                  <span className="break-all"><code>{r.from_path}</code> → <code>{r.to_path}</code></span>
                  <form action={deleteRedirect.bind(null, r.id)}><button className="text-xs text-[#a3362a] underline" type="submit">Remover</button></form>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
      <Card title="Automáticos (slugs de artigos alterados)" className="mt-6">
        {(history ?? []).length === 0 ? <p className="text-sm text-muted">Nenhum.</p> : (
          <ul className="divide-y divide-border text-sm">
            {(history ?? []).map((h) => {
              const a = h.article as unknown as { slug: string; category: import("@/i18n/routes").CategoryKey; title: string } | null;
              return (
                <li key={`${h.lang}/${h.slug}`} className="py-2">
                  <code>/{h.lang}/…/{h.slug}</code> → {a ? <code>{href(h.lang, { kind: "article", category: a.category, slug: a.slug })}</code> : "artigo removido"} <span className="text-muted">· {formatDateTime(h.created_at)}</span>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </>
  );
}
