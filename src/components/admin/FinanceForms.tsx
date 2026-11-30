"use client";

import { useActionState } from "react";
import { addCost, addRevenue, type FinanceState } from "@/app/admin/(panel)/finance/actions";

const currencySelect = (id: string) => (
  <select id={id} name="currency" className="field-input" defaultValue="EUR">
    <option>EUR</option><option>GBP</option><option>USD</option>
  </select>
);

export function FinanceForms() {
  const [rev, revAction, revPending] = useActionState<FinanceState, FormData>(addRevenue, {});
  const [cost, costAction, costPending] = useActionState<FinanceState, FormData>(addCost, {});
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <form action={revAction} className="grid gap-3 border border-border bg-white p-5 sm:grid-cols-2">
        <h2 className="font-sans text-sm font-semibold sm:col-span-2">Adicionar receita</h2>
        <div><label className="field-label" htmlFor="r-period">Mês</label><input id="r-period" name="period" type="month" required className="field-input" /></div>
        <div><label className="field-label" htmlFor="r-source">Origem</label>
          <select id="r-source" name="source" className="field-input"><option value="adsense">Google AdSense</option><option value="amazon">Amazon Associates</option><option value="booking">Booking.com</option><option value="gumroad">Gumroad</option><option value="other">Outro</option></select></div>
        <div><label className="field-label" htmlFor="r-gross">Bruto</label><input id="r-gross" name="gross" type="number" step="0.01" min="0" required className="field-input" /></div>
        <div><label className="field-label" htmlFor="r-currency">Moeda</label>{currencySelect("r-currency")}</div>
        <div><label className="field-label" htmlFor="r-fees">Taxas (se conhecidas)</label><input id="r-fees" name="fees" type="number" step="0.01" min="0" className="field-input" /></div>
        <div><label className="field-label" htmlFor="r-net">Líquido (se conhecido)</label><input id="r-net" name="net" type="number" step="0.01" className="field-input" /></div>
        <div className="sm:col-span-2"><label className="field-label" htmlFor="r-notes">Notas</label><input id="r-notes" name="notes" className="field-input" /></div>
        {rev.error && <p role="alert" className="field-error sm:col-span-2">{rev.error}</p>}
        <button className="btn btn-primary w-fit" disabled={revPending} type="submit">Guardar receita</button>
      </form>
      <form action={costAction} className="grid gap-3 border border-border bg-white p-5 sm:grid-cols-2">
        <h2 className="font-sans text-sm font-semibold sm:col-span-2">Adicionar custo</h2>
        <div><label className="field-label" htmlFor="c-period">Mês</label><input id="c-period" name="period" type="month" required className="field-input" /></div>
        <div><label className="field-label" htmlFor="c-category">Categoria</label>
          <select id="c-category" name="category" className="field-input"><option value="domain">Domínio</option><option value="hosting">Alojamento</option><option value="database">Base de dados</option><option value="ai">IA</option><option value="email">Email</option><option value="media">Imagens/media</option><option value="other">Outro</option></select></div>
        <div><label className="field-label" htmlFor="c-amount">Valor</label><input id="c-amount" name="amount" type="number" step="0.01" min="0" required className="field-input" /></div>
        <div><label className="field-label" htmlFor="c-currency">Moeda</label>{currencySelect("c-currency")}</div>
        <div className="sm:col-span-2"><label className="field-label" htmlFor="c-notes">Notas</label><input id="c-notes" name="notes" className="field-input" /></div>
        {cost.error && <p role="alert" className="field-error sm:col-span-2">{cost.error}</p>}
        <button className="btn btn-primary w-fit" disabled={costPending} type="submit">Guardar custo</button>
      </form>
    </div>
  );
}
