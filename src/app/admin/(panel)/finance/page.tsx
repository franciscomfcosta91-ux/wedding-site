import { requireAdmin } from "@/lib/auth/dal";
import { Card, PageHeader } from "@/components/admin/ui";
import { FinanceForms } from "@/components/admin/FinanceForms";
import { deleteEntry } from "./actions";

export const instant = false;

const sourceLabels: Record<string, string> = { adsense: "Google AdSense", amazon: "Amazon Associates", booking: "Booking.com", gumroad: "Gumroad", other: "Outro" };
const costLabels: Record<string, string> = { domain: "Domínio", hosting: "Alojamento", database: "Base de dados", ai: "IA", email: "Email", media: "Imagens/media", other: "Outro" };
const money = (v: number, c: string) => new Intl.NumberFormat("pt-PT", { style: "currency", currency: c }).format(v);

export default async function FinancePage() {
  const { supabase } = await requireAdmin();
  const [{ data: revenue }, { data: costs }] = await Promise.all([
    supabase.from("revenue_entries").select("*").order("period_month", { ascending: false }).limit(500),
    supabase.from("cost_entries").select("*").order("period_month", { ascending: false }).limit(500),
  ]);

  // Monthly summary per currency (no currency conversion).
  const summary = new Map<string, { revenue: number; costs: number }>();
  for (const r of revenue ?? []) {
    const k = `${r.period_month.slice(0, 7)} ${r.currency}`;
    const s = summary.get(k) ?? { revenue: 0, costs: 0 };
    s.revenue += Number(r.net ?? Number(r.gross) - Number(r.fees ?? 0));
    summary.set(k, s);
  }
  for (const c of costs ?? []) {
    const k = `${c.period_month.slice(0, 7)} ${c.currency}`;
    const s = summary.get(k) ?? { revenue: 0, costs: 0 };
    s.costs += Number(c.amount);
    summary.set(k, s);
  }

  return (
    <>
      <PageHeader title="Receitas e custos" description="Registo manual a partir dos relatórios de cada plataforma. Não há ligação automática nem valores estimados." />
      <FinanceForms />
      <Card title="Resumo mensal (líquido − custos, por moeda)" className="mt-6">
        {summary.size === 0 ? <p className="text-sm text-muted">Sem registos.</p> : (
          <table className="w-full text-sm">
            <thead className="text-left text-muted"><tr><th scope="col" className="py-1">Mês</th><th scope="col">Receita líquida</th><th scope="col">Custos</th><th scope="col">Resultado</th></tr></thead>
            <tbody>
              {[...summary.entries()].sort((a, b) => b[0].localeCompare(a[0])).map(([k, s]) => {
                const [m, c] = k.split(" ");
                return <tr key={k} className="border-t border-border"><td className="py-1">{m}</td><td>{money(s.revenue, c)}</td><td>{money(s.costs, c)}</td><td className="font-medium">{money(s.revenue - s.costs, c)}</td></tr>;
              })}
            </tbody>
          </table>
        )}
      </Card>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card title="Receitas">
          <ul className="divide-y divide-border text-sm">
            {(revenue ?? []).map((r) => (
              <li key={r.id} className="flex justify-between gap-2 py-2">
                <span>{r.period_month.slice(0, 7)} · {sourceLabels[r.source] ?? r.source} · bruto {money(Number(r.gross), r.currency)}{r.fees != null && ` · taxas ${money(Number(r.fees), r.currency)}`}{r.net != null && ` · líquido ${money(Number(r.net), r.currency)}`}{r.notes && <span className="block text-muted">{r.notes}</span>}</span>
                <form action={deleteEntry.bind(null, "revenue_entries", r.id)}><button className="text-xs text-[#a3362a] underline" type="submit">Apagar</button></form>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Custos">
          <ul className="divide-y divide-border text-sm">
            {(costs ?? []).map((c) => (
              <li key={c.id} className="flex justify-between gap-2 py-2">
                <span>{c.period_month.slice(0, 7)} · {costLabels[c.category]} · {money(Number(c.amount), c.currency)}{c.notes && <span className="block text-muted">{c.notes}</span>}</span>
                <form action={deleteEntry.bind(null, "cost_entries", c.id)}><button className="text-xs text-[#a3362a] underline" type="submit">Apagar</button></form>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
