import Link from "next/link";
import { requireAdmin } from "@/lib/auth/dal";
import { reviewCutoffIso } from "@/lib/admin/dates";
import { PageHeader, formatDateTime } from "@/components/admin/ui";
import { markChecked } from "./actions";

export const instant = false;

export default async function AffiliatesPage({ searchParams }: PageProps<"/admin/affiliates">) {
  const { supabase } = await requireAdmin();
  const filter = (await searchParams).filter;
  const cutoff = reviewCutoffIso();
  let query = supabase.from("affiliate_links").select("id, internal_label, provider, item_name, market, lang, is_active, last_checked_at, article_affiliate_links(count)").order("internal_label");
  if (filter === "check") query = query.eq("is_active", true).or(`last_checked_at.is.null,last_checked_at.lt.${cutoff}`);
  const { data } = await query;
  return (
    <>
      <PageHeader
        title="Links de afiliados"
        description="Cole aqui os links oficiais gerados nos programas de afiliados. Não usar encurtadores que escondam o destino."
        actions={<Link className="btn btn-primary" href="/admin/affiliates/new">Novo link</Link>}
      />
      <p className="mb-3 text-sm">
        <Link className="link" href="/admin/affiliates">Todos</Link> · <Link className="link" href="/admin/affiliates?filter=check">A verificar (nunca verificados ou há mais de 90 dias)</Link>
      </p>
      <div className="overflow-x-auto border border-border bg-white">
        <table className="w-full min-w-[46rem] text-sm">
          <thead className="text-left text-muted">
            <tr className="border-b border-border">
              <th scope="col" className="p-3">Etiqueta</th>
              <th scope="col" className="p-3">Fornecedor</th>
              <th scope="col" className="p-3">Mercado / idioma</th>
              <th scope="col" className="p-3">Artigos</th>
              <th scope="col" className="p-3">Última verificação</th>
              <th scope="col" className="p-3"><span className="sr-only">Ações</span></th>
            </tr>
          </thead>
          <tbody>
            {(data ?? []).length === 0 && <tr><td colSpan={6} className="p-6 text-center text-muted">Sem links.</td></tr>}
            {(data ?? []).map((l) => (
              <tr key={l.id} className={`border-b border-border last:border-0 ${l.is_active ? "" : "text-muted"}`}>
                <td className="p-3"><Link className="font-medium hover:underline" href={`/admin/affiliates/${l.id}`}>{l.internal_label}</Link><span className="block text-xs text-muted">{l.item_name}{!l.is_active && " · inativo"}</span></td>
                <td className="p-3">{l.provider}</td>
                <td className="p-3">{l.market ?? "—"} / {l.lang?.toUpperCase() ?? "ambos"}</td>
                <td className="p-3">{(l.article_affiliate_links as unknown as Array<{ count: number }>)?.[0]?.count ?? 0}</td>
                <td className="p-3">{formatDateTime(l.last_checked_at)}</td>
                <td className="p-3">
                  <form action={markChecked.bind(null, l.id)}><button type="submit" className="link text-xs">Marcar verificado hoje</button></form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
