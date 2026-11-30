"use client";

import { useState } from "react";
import type { Lang } from "@/i18n/config";
import { formatCurrency, formatNumber } from "@/i18n";
import { beverageKeys, calculateDrinks, defaultDrinksAssumptions, drinksInputSchema, type BeverageKey } from "@/lib/tools/drinks";
import { CheckboxField, Fieldset, NumberField, SelectField, parseNumber } from "./fields";
import { ToolActions } from "./actions";
import { getToolLabels } from "./labels";

type Currency = "EUR" | "GBP" | "USD";
const d = defaultDrinksAssumptions;

const initial = {
  adults: "100", children: "10", alcoholDrinkers: "80", durationHours: "6",
  wine: String(d.shares.wine), beer: String(d.shares.beer), spirits: String(d.shares.spirits),
  firstHour: String(d.assumptions.alcoholicServingsFirstHour),
  extraHour: String(d.assumptions.alcoholicServingsPerExtraHour),
  softPerHour: String(d.assumptions.softServingsPerHour),
  waterPerHour: String(d.assumptions.waterLitresPerGuestPerHour),
  contingency: String(d.contingencyPercent),
};
type Fields = typeof initial;
const emptySizes = Object.fromEntries(beverageKeys.map((k) => [k, String(d.bottleSizesMl[k])])) as Record<BeverageKey, string>;
const emptyPrices = Object.fromEntries(beverageKeys.map((k) => [k, ""])) as Record<BeverageKey, string>;

export default function DrinksCalculator({ lang }: { lang: Lang }) {
  const L = getToolLabels(lang);
  const [f, setF] = useState<Fields>(initial);
  const [toast, setToast] = useState(true);
  const [sizes, setSizes] = useState(emptySizes);
  const [prices, setPrices] = useState(emptyPrices);
  const [currency, setCurrency] = useState<Currency>(lang === "pt" ? "EUR" : "GBP");
  const set = (k: keyof Fields) => (v: string) => setF((p) => ({ ...p, [k]: v }));

  const pricesParsed = Object.fromEntries(
    beverageKeys.map((k) => [k, parseNumber(prices[k])]).filter(([, v]) => v !== undefined),
  );
  const parsed = drinksInputSchema.safeParse({
    adults: parseNumber(f.adults),
    children: parseNumber(f.children),
    alcoholDrinkers: parseNumber(f.alcoholDrinkers),
    durationHours: parseNumber(f.durationHours),
    shares: { wine: parseNumber(f.wine) ?? 0, beer: parseNumber(f.beer) ?? 0, spirits: parseNumber(f.spirits) ?? 0 },
    sparklingToast: toast,
    assumptions: {
      ...d.assumptions,
      alcoholicServingsFirstHour: parseNumber(f.firstHour),
      alcoholicServingsPerExtraHour: parseNumber(f.extraHour),
      softServingsPerHour: parseNumber(f.softPerHour),
      waterLitresPerGuestPerHour: parseNumber(f.waterPerHour),
    },
    bottleSizesMl: Object.fromEntries(beverageKeys.map((k) => [k, parseNumber(sizes[k])])),
    caseSizes: d.caseSizes,
    contingencyPercent: parseNumber(f.contingency),
    pricesPerBottle: pricesParsed,
  });
  const issues = parsed.success ? new Map<string, string>() : new Map(parsed.error.issues.map((i) => [String(i.path[0]), i.message]));
  const err = (k: string) => {
    if (!issues.has(k)) return undefined;
    const m = issues.get(k);
    if (m === "drinkersExceedAdults") return L.shared.errors.drinkersExceedAdults;
    if (m === "guestsRequired") return L.shared.errors.guestsRequired;
    return L.shared.errors.nonNegative;
  };
  const r = parsed.success ? calculateDrinks(parsed.data) : null;
  const money = (v: number) => formatCurrency(lang, v, currency, 2);
  const names: Record<BeverageKey, string> = { wine: L.drinks.wine, beer: L.drinks.beer, spirits: L.drinks.spirits, sparkling: L.drinks.sparkling, softDrinks: L.drinks.softDrinks, water: L.drinks.water };

  return (
    <div className="space-y-8">
      <p role="note" className="border-l-2 border-olive bg-white p-4 text-sm">{L.drinks.responsible}</p>
      <Fieldset legend={L.drinks.guestsTitle}>
        <NumberField label={L.common.adults} value={f.adults} onChange={set("adults")} min={0} step={1} error={err("adults")} />
        <NumberField label={L.common.children} value={f.children} onChange={set("children")} min={0} step={1} error={err("children")} />
        <NumberField label={L.drinks.drinkers} value={f.alcoholDrinkers} onChange={set("alcoholDrinkers")} min={0} step={1} error={err("alcoholDrinkers")} />
        <NumberField label={L.drinks.duration} value={f.durationHours} onChange={set("durationHours")} min={0.5} max={16} step={0.5} suffix={L.drinks.hours} error={err("durationHours")} />
      </Fieldset>
      <Fieldset legend={L.drinks.preferencesTitle}>
        <NumberField label={L.drinks.wine} value={f.wine} onChange={set("wine")} min={0} max={100} suffix="%" />
        <NumberField label={L.drinks.beer} value={f.beer} onChange={set("beer")} min={0} max={100} suffix="%" />
        <NumberField label={L.drinks.spirits} value={f.spirits} onChange={set("spirits")} min={0} max={100} suffix="%" />
        <CheckboxField label={L.drinks.toast} checked={toast} onChange={setToast} />
      </Fieldset>
      <details className="border border-border bg-white p-5">
        <summary className="cursor-pointer font-display text-xl">{L.drinks.assumptionsTitle}</summary>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <NumberField label={L.drinks.firstHour} value={f.firstHour} onChange={set("firstHour")} min={0} max={5} step={0.5} error={err("assumptions")} />
          <NumberField label={L.drinks.extraHour} value={f.extraHour} onChange={set("extraHour")} min={0} max={5} step={0.5} />
          <NumberField label={L.drinks.softPerHour} value={f.softPerHour} onChange={set("softPerHour")} min={0} max={5} step={0.5} />
          <NumberField label={L.drinks.waterPerHour} value={f.waterPerHour} onChange={set("waterPerHour")} min={0} max={2} step={0.05} />
          <NumberField label={L.common.contingency} value={f.contingency} onChange={set("contingency")} min={0} max={100} suffix="%" error={err("contingencyPercent")} />
          <SelectField label={L.common.currency} value={currency} onChange={setCurrency} options={(["EUR", "GBP", "USD"] as const).map((c) => ({ value: c, label: c }))} />
          {beverageKeys.map((k) => (
            <NumberField key={`size-${k}`} label={`${L.drinks.bottleSizes}: ${names[k]}`} value={sizes[k]} onChange={(v) => setSizes((p) => ({ ...p, [k]: v }))} min={100} step={10} error={err("bottleSizesMl")} />
          ))}
          {beverageKeys.map((k) => (
            <NumberField key={`price-${k}`} label={`${L.drinks.prices}: ${names[k]}`} value={prices[k]} onChange={(v) => setPrices((p) => ({ ...p, [k]: v }))} min={0} suffix={currency} />
          ))}
        </div>
      </details>

      {!r && <p role="alert" className="field-error">{L.shared.invalid}</p>}
      {r && (
        <section aria-labelledby="drinks-results" className="space-y-6">
          <h2 id="drinks-results" className="text-display-md">{L.drinks.results}</h2>
          <div className="overflow-x-auto border border-border bg-white" tabIndex={0} role="region" aria-label={L.drinks.results}>
            <table className="w-full min-w-[36rem] text-sm" aria-live="polite">
              <thead className="text-left">
                <tr className="border-b border-border">
                  <th scope="col" className="p-3">{L.common.category}</th>
                  <th scope="col" className="p-3">{L.drinks.servings}</th>
                  <th scope="col" className="p-3">{L.drinks.litres}</th>
                  <th scope="col" className="p-3">{L.drinks.bottles}</th>
                  <th scope="col" className="p-3">{L.drinks.cases}</th>
                  {r.estimatedCost !== undefined && <th scope="col" className="p-3">{L.drinks.cost}</th>}
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {r.lines.map((l) => (
                  <tr key={l.key} className="border-b border-border last:border-0">
                    <th scope="row" className="p-3 text-left font-normal">{names[l.key]}</th>
                    <td className="p-3">{formatNumber(lang, l.servings, 0)}</td>
                    <td className="p-3">{formatNumber(lang, l.litres)}</td>
                    <td className="p-3 font-medium">{formatNumber(lang, l.bottles, 0)}</td>
                    <td className="p-3">{formatNumber(lang, l.cases, 0)}</td>
                    {r.estimatedCost !== undefined && <td className="p-3">{l.cost !== undefined ? money(l.cost) : "—"}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {r.estimatedCost !== undefined && <p className="font-display text-2xl">{L.drinks.estimatedCost}: {money(r.estimatedCost)}</p>}
          <ToolActions
            labels={L.shared}
            onReset={() => { setF(initial); setSizes(emptySizes); setPrices(emptyPrices); setToast(true); }}
            csv={{
              filename: lang === "pt" ? "lista-bebidas-casamento.csv" : "wedding-drinks-list.csv",
              rows: () => [
                [L.common.category, L.drinks.servings, L.drinks.litres, L.drinks.bottles, L.drinks.cases, `${L.drinks.cost} (${currency})`],
                ...r.lines.map((l) => [names[l.key], l.servings, l.litres, l.bottles, l.cases, l.cost ?? ""]),
              ],
            }}
          />
        </section>
      )}
    </div>
  );
}
