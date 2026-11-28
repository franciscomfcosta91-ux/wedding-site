"use client";

import { useState } from "react";
import type { Lang } from "@/i18n/config";
import { formatCurrency } from "@/i18n";
import { calculateCostPerGuest, costPerGuestInputSchema } from "@/lib/tools/cost-per-guest";
import { Fieldset, NumberField, SelectField, parseNumber } from "./fields";
import { Stat, ToolActions } from "./actions";
import { getToolLabels } from "./labels";

type Currency = "EUR" | "GBP" | "USD";

const initial = {
  adults: "90", children: "10", adultMenuPrice: "75", childMenuPrice: "35",
  venueCost: "2500", entertainmentCost: "1500", decorationCost: "1200", photographyCost: "2000", additionalCost: "0",
  serviceChargePercent: "0", taxPercent: "23",
};
type Fields = typeof initial;

export default function CostPerGuestCalculator({ lang }: { lang: Lang }) {
  const L = getToolLabels(lang);
  const [f, setF] = useState<Fields>(lang === "pt" ? initial : { ...initial, taxPercent: "20" });
  const [currency, setCurrency] = useState<Currency>(lang === "pt" ? "EUR" : "GBP");
  const [taxMode, setTaxMode] = useState<"included" | "add">("included");
  const set = (k: keyof Fields) => (v: string) => setF((prev) => ({ ...prev, [k]: v }));

  const parsed = costPerGuestInputSchema.safeParse({
    ...Object.fromEntries(Object.entries(f).map(([k, v]) => [k, parseNumber(v)])),
    taxMode,
  });
  const issues = parsed.success ? new Map<string, string>() : new Map(parsed.error.issues.map((i) => [String(i.path[0]), i.message]));
  const err = (k: string) => {
    if (!issues.has(k)) return undefined;
    return issues.get(k) === "guestsRequired" ? L.shared.errors.guestsRequired : L.shared.errors.nonNegative;
  };
  const r = parsed.success ? calculateCostPerGuest(parsed.data) : null;
  const money = (v: number) => formatCurrency(lang, v, currency, 2);

  return (
    <div className="space-y-8">
      <Fieldset legend={L.cpg.guestsTitle}>
        <NumberField label={L.common.adults} value={f.adults} onChange={set("adults")} min={0} step={1} error={err("adults")} />
        <NumberField label={L.common.children} value={f.children} onChange={set("children")} min={0} step={1} error={err("children")} />
        <NumberField label={L.cpg.adultMenu} value={f.adultMenuPrice} onChange={set("adultMenuPrice")} min={0} suffix={currency} error={err("adultMenuPrice")} />
        <NumberField label={L.cpg.childMenu} value={f.childMenuPrice} onChange={set("childMenuPrice")} min={0} suffix={currency} error={err("childMenuPrice")} />
        <SelectField label={L.common.currency} value={currency} onChange={setCurrency} options={(["EUR", "GBP", "USD"] as const).map((c) => ({ value: c, label: c }))} />
      </Fieldset>
      <Fieldset legend={L.cpg.fixedTitle}>
        <NumberField label={L.cpg.venue} value={f.venueCost} onChange={set("venueCost")} min={0} suffix={currency} error={err("venueCost")} />
        <NumberField label={L.cpg.entertainment} value={f.entertainmentCost} onChange={set("entertainmentCost")} min={0} suffix={currency} error={err("entertainmentCost")} />
        <NumberField label={L.cpg.decoration} value={f.decorationCost} onChange={set("decorationCost")} min={0} suffix={currency} error={err("decorationCost")} />
        <NumberField label={L.cpg.photography} value={f.photographyCost} onChange={set("photographyCost")} min={0} suffix={currency} error={err("photographyCost")} />
        <NumberField label={L.cpg.additional} value={f.additionalCost} onChange={set("additionalCost")} min={0} suffix={currency} error={err("additionalCost")} />
      </Fieldset>
      <Fieldset legend={L.cpg.taxTitle}>
        <NumberField label={L.cpg.serviceCharge} value={f.serviceChargePercent} onChange={set("serviceChargePercent")} min={0} max={50} suffix="%" error={err("serviceChargePercent")} />
        <SelectField label={L.cpg.taxMode} value={taxMode} onChange={setTaxMode} options={[{ value: "included", label: L.cpg.taxIncluded }, { value: "add", label: L.cpg.taxAdd }]} />
        {taxMode === "add" && (
          <NumberField label={L.cpg.taxPercent} value={f.taxPercent} onChange={set("taxPercent")} min={0} max={50} suffix="%" error={err("taxPercent")} />
        )}
      </Fieldset>

      {!r && <p role="alert" className="field-error">{L.shared.invalid}</p>}
      {r && (
        <section aria-labelledby="cpg-results" className="space-y-6">
          <h2 id="cpg-results" className="text-display-md">{L.shared.results}</h2>
          <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-live="polite">
            <Stat label={L.cpg.costPerGuest} value={money(r.costPerGuest)} emphasis />
            <Stat label={L.cpg.total} value={money(r.total)} emphasis />
            <Stat label={L.common.guests} value={String(r.guests)} emphasis />
            <Stat label={L.cpg.variableCosts} value={money(r.variableCosts)} />
            <Stat label={L.cpg.fixedCosts} value={money(r.fixedCosts)} />
            {r.serviceCharge > 0 && <Stat label={L.cpg.serviceChargeLine} value={money(r.serviceCharge)} />}
            {r.tax > 0 && <Stat label={L.cpg.tax} value={money(r.tax)} />}
            <Stat label={`${L.cpg.costPerGuest} — ${L.cpg.variablePerGuest}`} value={money(r.variablePerGuest)} />
            <Stat label={`${L.cpg.costPerGuest} — ${L.cpg.fixedPerGuest}`} value={money(r.fixedPerGuest)} />
          </dl>
          <ToolActions
            labels={L.shared}
            onReset={() => { setF(initial); setTaxMode("included"); }}
            csv={{
              filename: lang === "pt" ? "custo-por-convidado.csv" : "cost-per-guest.csv",
              rows: () => [
                [L.common.category, `${L.common.amount} (${currency})`],
                [L.cpg.variableCosts, r.variableCosts],
                [L.cpg.fixedCosts, r.fixedCosts],
                [L.cpg.serviceChargeLine, r.serviceCharge],
                [L.cpg.tax, r.tax],
                [L.cpg.total, r.total],
                [L.common.guests, r.guests],
                [L.cpg.costPerGuest, r.costPerGuest],
              ],
            }}
          />
        </section>
      )}
    </div>
  );
}
