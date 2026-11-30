import Link from "next/link";
import { requireAdmin } from "@/lib/auth/dal";
import { PageHeader, StatusBadge, formatDateTime } from "@/components/admin/ui";

export const instant = false;

export default async function ProductsPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("products").select("id, title, lang, status, suggested_price, currency, display_order, updated_at").order("display_order").order("updated_at", { ascending: false });
  return (
    <>
      <PageHeader
        title="Produtos digitais"
        description={`Vendidos através de checkout externo (${process.env.NEXT_PUBLIC_CHECKOUT_PROVIDER_LABEL ?? "Gumroad"}). Não há pagamentos neste site.`}
        actions={<Link className="btn btn-primary" href="/admin/products/new">Novo produto</Link>}
      />
      <ul className="divide-y divide-border border border-border bg-white">
        {(data ?? []).length === 0 && <li className="p-6 text-center text-muted">Sem produtos.</li>}
        {(data ?? []).map((p) => (
          <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
            <Link className="font-medium hover:underline" href={`/admin/products/${p.id}`}>{p.title}</Link>
            <span className="flex items-center gap-3 text-muted"><span className="uppercase">{p.lang}</span> {p.suggested_price != null ? `${p.suggested_price} ${p.currency}` : ""} <StatusBadge status={p.status} /> {formatDateTime(p.updated_at)}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
