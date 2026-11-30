import Link from "next/link";
import { requireAdmin } from "@/lib/auth/dal";
import { getDictionary } from "@/i18n";
import { categoryKeys } from "@/i18n/routes";
import { PageHeader } from "@/components/admin/ui";
import { BacklogTools } from "@/components/admin/BacklogTools";
import { setBacklogStatus } from "./actions";

export const instant = false;

const pt = getDictionary("pt");
const statuses = { idea: "Ideia", planned: "Planeado", drafting: "Em redação", review: "Em revisão", published: "Publicado", discarded: "Descartado" } as const;
const intents: Record<string, string> = { informational: "Informativa", commercial: "Comercial", transactional: "Transacional", navigational: "Navegação" };

function one(v: string | string[] | undefined) {
  return (Array.isArray(v) ? v[0] : v) ?? "";
}

export default async function BacklogPage({ searchParams }: PageProps<"/admin/backlog">) {
  const { supabase } = await requireAdmin();
  const sp = await searchParams;
  const lang = one(sp.lang);
  const cluster = one(sp.cluster);
  const status = one(sp.status);
  let q = supabase.from("editorial_backlog").select("*", { count: "exact" });
  if (lang === "pt" || lang === "en") q = q.eq("lang", lang);
  if ((categoryKeys as readonly string[]).includes(cluster)) q = q.eq("cluster", cluster);
  if (status in statuses) q = q.eq("status", status);
  const { data, count } = await q.order("priority").order("cluster").order("title").limit(500);

  return (
    <>
      <PageHeader title="Backlog editorial" description={`${count ?? 0} tópicos. Sem volumes de pesquisa inventados: importe dados reais de uma ferramenta de keywords.`} />
      <BacklogTools />
      <form className="my-4 flex flex-wrap gap-2">
        <select name="lang" defaultValue={lang} className="field-input w-auto" aria-label="Idioma"><option value="">Ambos</option><option value="pt">PT</option><option value="en">EN</option></select>
        <select name="cluster" defaultValue={cluster} className="field-input w-auto" aria-label="Cluster"><option value="">Todos os clusters</option>{categoryKeys.map((k) => <option key={k} value={k}>{pt.nav[k]}</option>)}</select>
        <select name="status" defaultValue={status} className="field-input w-auto" aria-label="Estado"><option value="">Todos os estados</option>{Object.entries(statuses).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <button className="btn btn-secondary" type="submit">Filtrar</button>
      </form>
      <div className="overflow-x-auto border border-border bg-white">
        <table className="w-full min-w-[64rem] text-sm">
          <thead className="text-left text-muted">
            <tr className="border-b border-border">
              <th scope="col" className="p-2">P</th><th scope="col" className="p-2">Tópico</th><th scope="col" className="p-2">Idioma / mercado</th>
              <th scope="col" className="p-2">Intenção</th><th scope="col" className="p-2">Keyword principal</th><th scope="col" className="p-2">Volume (real)</th>
              <th scope="col" className="p-2">Ferramentas / monetização</th><th scope="col" className="p-2">Estado</th>
            </tr>
          </thead>
          <tbody>
            {(data ?? []).length === 0 && <tr><td colSpan={8} className="p-6 text-center text-muted">Vazio. Use “Importar tópicos iniciais”.</td></tr>}
            {(data ?? []).map((b) => (
              <tr key={b.id} className="border-b border-border align-top last:border-0">
                <td className="p-2">{b.priority}</td>
                <td className="p-2"><span className="font-medium">{b.title}</span><span className="block text-xs text-muted">{pt.nav[b.cluster as keyof typeof pt.nav]} · {b.required_sources}</span>{b.article_id && <Link className="link text-xs" href={`/admin/articles/${b.article_id}`}>artigo</Link>}</td>
                <td className="p-2 uppercase">{b.lang} <span className="normal-case text-muted">{b.market}</span></td>
                <td className="p-2">{intents[b.search_intent]}</td>
                <td className="p-2">{b.primary_keyword}<span className="block text-xs text-muted">{(b.secondary_keywords ?? []).join(", ")}</span></td>
                <td className="p-2">{b.keyword_volume ?? <span className="text-muted">—</span>}{b.keyword_source && <span className="block text-xs text-muted">{b.keyword_source}</span>}</td>
                <td className="p-2 text-xs">{(b.related_tools ?? []).join(", ")}<span className="block text-muted">{(b.monetization ?? []).join(", ")}</span></td>
                <td className="p-2">
                  <form action={async (fd: FormData) => { "use server"; await setBacklogStatus(b.id, String(fd.get("status"))); }} className="flex gap-1">
                    <select name="status" defaultValue={b.status} className="field-input min-h-8 w-auto py-0 text-xs" aria-label={`Estado: ${b.title}`}>{Object.entries(statuses).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
                    <button className="text-xs underline" type="submit">OK</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
