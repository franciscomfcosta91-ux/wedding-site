"use client";

import { useState } from "react";
import type { Lang } from "@/i18n/config";
import { formatCurrency, interpolate } from "@/i18n";
import { calculateGift, contextCurrency, giftContexts, giftInputSchema, relationships, type GiftContext, type Relationship } from "@/lib/tools/gift";
import { Fieldset, NumberField, SelectField, parseNumber } from "./fields";
import { ToolActions } from "./actions";
import { getToolLabels } from "./labels";

type Currency = "EUR" | "GBP" | "USD";

export default function GiftCalculator({ lang }: { lang: Lang }) {
  const L = getToolLabels(lang);
  const [context, setContext] = useState<GiftContext>(lang === "pt" ? "pt" : "uk");
  const [relationship, setRelationship] = useState<Relationship>("friend");
  const [attendees, setAttendees] = useState("1");
  const [budget, setBudget] = useState("");
  const [travel, setTravel] = useState("");
  const [otherCurrency, setOtherCurrency] = useState<Currency>("EUR");
  const currency: Currency = context === "other" ? otherCurrency : contextCurrency[context];

  const parsed = giftInputSchema.safeParse({
    context,
    relationship,
    attendees: parseNumber(attendees),
    personalBudget: parseNumber(budget),
    travelCosts: parseNumber(travel),
  });
  const issues = parsed.success ? new Set<string>() : new Set(parsed.error.issues.map((i) => String(i.path[0])));
  const r = parsed.success ? calculateGift(parsed.data) : null;
  const money = (v: number) => formatCurrency(lang, v, currency);
  const needsBudget = context === "other" && parseNumber(budget) === undefined;

  return (
    <div className="space-y-8">
      <p role="note" className="border-l-2 border-olive bg-white p-4 text-sm">{L.gift.notObligation}</p>
      <Fieldset legend={L.gift.result}>
        <SelectField label={L.gift.context} value={context} onChange={setContext} options={giftContexts.map((c) => ({ value: c, label: L.gift.contexts[c] }))} />
        {context === "other" ? (
          <SelectField label={L.common.currency} value={otherCurrency} onChange={setOtherCurrency} options={(["EUR", "GBP", "USD"] as const).map((c) => ({ value: c, label: c }))} />
        ) : (
          <SelectField label={L.gift.relationship} value={relationship} onChange={setRelationship} options={relationships.map((rel) => ({ value: rel, label: L.gift.relationships[rel] }))} />
        )}
        <NumberField label={L.gift.attendees} value={attendees} onChange={setAttendees} min={1} max={20} step={1} error={issues.has("attendees") ? L.shared.errors.positive : undefined} />
        <NumberField label={L.gift.budget} value={budget} onChange={setBudget} min={0} suffix={currency} error={issues.has("personalBudget") ? L.shared.errors.nonNegative : undefined} />
        {context !== "other" && (
          <NumberField label={L.gift.travel} value={travel} onChange={setTravel} min={0} suffix={currency} error={issues.has("travelCosts") ? L.shared.errors.nonNegative : undefined} />
        )}
      </Fieldset>

      {!r && <p role="alert" className="field-error">{L.shared.invalid}</p>}
      {needsBudget && <p className="text-muted">{L.gift.budgetRequired}</p>}
      {r && !needsBudget && (
        <section aria-labelledby="gift-results" aria-live="polite" className="space-y-5 border border-border bg-white p-6">
          <h2 id="gift-results" className="eyebrow">{L.gift.result}</h2>
          <p className="font-display text-5xl">{r.low === r.high ? money(r.high) : `${money(r.low)} – ${money(r.high)}`}</p>
          {r.basis === "budget" && <p className="text-sm text-muted">{L.gift.budgetBasis}</p>}
          {r.travelAdjustment > 0 && <p className="text-sm text-muted">{interpolate(L.gift.travelNote, { amount: money(r.travelAdjustment) })}</p>}
          {r.budgetBelowReference ? (
            <p className="text-sm">{L.gift.belowReference}</p>
          ) : (
            r.limitedByBudget && <p className="text-sm text-muted">{L.gift.limitedByBudget}</p>
          )}
        </section>
      )}

      <section className="border-t border-border pt-6">
        <h2 className="text-2xl">{L.gift.alternativesTitle}</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-muted">
          {L.gift.alternatives.map((a) => <li key={a}>{a}</li>)}
        </ul>
      </section>
      <ToolActions labels={L.shared} onReset={() => { setAttendees("1"); setBudget(""); setTravel(""); setRelationship("friend"); }} />
    </div>
  );
}
