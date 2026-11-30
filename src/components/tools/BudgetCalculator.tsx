"use client";

import { useState } from "react";
import type { Lang } from "@/i18n/config";
import { formatCurrency, formatNumber } from "@/i18n";
import {
  amountToPercent,
  budgetInputSchema,
  budgetMarkets,
  calculateBudget,
  templateCategories,
  weddingStyles,
  type BudgetCategoryInput,
  type BudgetMarket,
  type WeddingStyle,
} from "@/lib/tools/budget";
import { Fieldset, NumberField, SelectField, parseNumber } from "./fields";
import { Stat, ToolActions } from "./actions";
import { getToolLabels } from "./labels";

type Currency = "EUR" | "GBP" | "USD";
const marketCurrency: Record<BudgetMarket, Currency> = { pt: "EUR", uk: "GBP", us: "USD", other: "EUR" };

export default function BudgetCalculator({ lang }: { lang: Lang }) {
  const L = getToolLabels(lang);
  const [totalText, setTotalText] = useState("20000");
  const [guestsText, setGuestsText] = useState("100");
  const [contingencyText, setContingencyText] = useState("10");
  const [market, setMarket] = useState<BudgetMarket>(lang === "pt" ? "pt" : "uk");
  const [currency, setCurrency] = useState<Currency>(lang === "pt" ? "EUR" : "GBP");
  const [style, setStyle] = useState<WeddingStyle>("classic");
  const [categories, setCategories] = useState<BudgetCategoryInput[]>(() => templateCategories("classic"));

  const parsed = budgetInputSchema.safeParse({
    totalBudget: parseNumber(totalText),
    guests: parseNumber(guestsText),
    contingencyPercent: parseNumber(contingencyText),
    currency,
    market,
    style,
    categories,
  });
  const issues = parsed.success ? {} : Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), true]));
  const result = parsed.success ? calculateBudget(parsed.data) : null;

  const money = (v: number) => formatCurrency(lang, v, currency);
  const updateCategory = (index: number, patch: Partial<BudgetCategoryInput>) =>
    setCategories((prev) => prev.map((c, i) => (i === index ? { ...c, ...patch } : c)));

  const reset = () => {
    setTotalText("20000");
    setGuestsText("100");
    setContingencyText("10");
    setStyle("classic");
    setCategories(templateCategories("classic"));
  };

  return (
    <div className="space-y-8">
      <Fieldset legend={L.budget.setup}>
        <NumberField label={L.budget.totalBudget} value={totalText} onChange={setTotalText} min={1} error={issues.totalBudget ? L.shared.errors.positive : undefined} />
        <NumberField label={L.common.guests} value={guestsText} onChange={setGuestsText} min={1} step={1} error={issues.guests ? L.shared.errors.positive : undefined} />
        <SelectField
          label={L.budget.market}
          value={market}
          onChange={(m) => { setMarket(m); setCurrency(marketCurrency[m]); }}
          options={budgetMarkets.map((m) => ({ value: m, label: L.budget.markets[m] }))}
        />
        <SelectField label={L.common.currency} value={currency} onChange={setCurrency} options={(["EUR", "GBP", "USD"] as const).map((c) => ({ value: c, label: c }))} />
        <SelectField label={L.budget.style} value={style} onChange={setStyle} options={weddingStyles.map((s) => ({ value: s, label: L.budget.styles[s] }))} />
        <NumberField label={L.common.contingency} value={contingencyText} onChange={setContingencyText} min={0} max={50} suffix="%" error={issues.contingencyPercent ? L.shared.errors.nonNegative : undefined} />
        <div className="sm:col-span-2">
          <button type="button" className="btn btn-secondary" onClick={() => setCategories(templateCategories(style))}>{L.budget.applyTemplate}</button>
          <p className="field-hint">{L.budget.templateNote}</p>
        </div>
      </Fieldset>

      {!result && <p role="alert" className="field-error">{L.shared.invalid}</p>}

      {result && (
        <section aria-labelledby="budget-results" className="space-y-8">
          <h2 id="budget-results" className="text-display-md">{L.shared.results}</h2>
          <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4" aria-live="polite">
            <Stat label={L.budget.costPerGuest} value={money(result.costPerGuest)} emphasis />
            <Stat label={L.budget.contingencyReserve} value={money(result.contingency)} />
            <Stat label={L.budget.fixedCosts} value={money(result.fixedTotal)} />
            <Stat label={L.budget.variableCosts} value={`${money(result.variableTotal)} · ${money(result.variablePerGuest)} / ${L.common.perGuest.toLowerCase()}`} />
            <Stat label={L.budget.allocated} value={`${money(result.allocated)} (${formatNumber(lang, result.allocatedPercent)}%)`} />
            <Stat
              label={result.remaining < 0 ? L.budget.overAllocated : L.budget.remaining}
              value={money(Math.abs(result.remaining))}
            />
          </dl>

          <div>
            <h3 className="text-2xl">{L.budget.breakdown}</h3>
            <div className="mt-4 flex h-6 w-full overflow-hidden border border-border bg-white" aria-hidden>
              {result.lines.filter((l) => l.amount > 0).map((l, i) => (
                <div
                  key={l.key}
                  title={`${L.budget.categories[l.key]}: ${formatNumber(lang, l.percent)}%`}
                  style={{ width: `${Math.min(100, l.percent)}%`, backgroundColor: i % 2 === 0 ? "#555e4a" : "#c9bba5" }}
                />
              ))}
            </div>
          </div>

          <div className="overflow-x-auto border border-border bg-white" tabIndex={0} role="region" aria-label={L.budget.allocation}>
            <table className="w-full min-w-[40rem] text-sm">
              <caption className="sr-only">{L.budget.allocation}</caption>
              <thead className="text-left">
                <tr className="border-b border-border">
                  <th scope="col" className="p-3">{L.common.category}</th>
                  <th scope="col" className="p-3">{L.common.type}</th>
                  <th scope="col" className="p-3">{L.common.percent}</th>
                  <th scope="col" className="p-3">{L.common.amount}</th>
                  <th scope="col" className="p-3">{L.common.perGuest}</th>
                </tr>
              </thead>
              <tbody>
                {result.lines.map((line, i) => (
                  <tr key={line.key} className="border-b border-border last:border-0">
                    <th scope="row" className="p-3 text-left font-normal">{L.budget.categories[line.key]}</th>
                    <td className="p-3">
                      <label className="sr-only" htmlFor={`type-${line.key}`}>{`${L.common.type}: ${L.budget.categories[line.key]}`}</label>
                      <select
                        id={`type-${line.key}`}
                        className="field-input min-h-9 py-1"
                        value={line.costType}
                        onChange={(e) => updateCategory(i, { costType: e.target.value as "fixed" | "variable" })}
                      >
                        <option value="fixed">{L.common.fixed}</option>
                        <option value="variable">{L.common.variable}</option>
                      </select>
                    </td>
                    <td className="p-3">
                      <label className="sr-only" htmlFor={`pct-${line.key}`}>{`% ${L.budget.categories[line.key]}`}</label>
                      <input
                        id={`pct-${line.key}`}
                        type="number"
                        min={0}
                        max={100}
                        step="0.5"
                        className="field-input min-h-9 w-24 py-1"
                        value={line.percent}
                        onChange={(e) => updateCategory(i, { percent: Math.max(0, Number(e.target.value) || 0) })}
                      />
                    </td>
                    <td className="p-3">
                      <label className="sr-only" htmlFor={`amt-${line.key}`}>{`${L.common.amount} ${L.budget.categories[line.key]}`}</label>
                      <input
                        id={`amt-${line.key}`}
                        type="number"
                        min={0}
                        step="10"
                        className="field-input min-h-9 w-32 py-1"
                        value={line.amount}
                        onChange={(e) => updateCategory(i, { percent: amountToPercent(Number(e.target.value) || 0, result.allocatable) })}
                      />
                    </td>
                    <td className="p-3 tabular-nums">{money(line.perGuest)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ToolActions
            labels={L.shared}
            onReset={reset}
            csv={{
              filename: lang === "pt" ? "orcamento-casamento.csv" : "wedding-budget.csv",
              rows: () => [
                [L.common.category, L.common.type, L.common.percent, `${L.common.amount} (${currency})`, `${L.common.perGuest} (${currency})`],
                ...result.lines.map((l) => [L.budget.categories[l.key], l.costType === "fixed" ? L.common.fixed : L.common.variable, l.percent, l.amount, l.perGuest]),
                [L.budget.contingencyReserve, "", Number(contingencyText), result.contingency, ""],
                [L.common.total, "", "", result.allocated + result.contingency, result.costPerGuest],
              ],
            }}
          />
        </section>
      )}
    </div>
  );
}
