"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { Lang } from "@/i18n/config";
import { interpolate } from "@/i18n";
import {
  detectIssues,
  formatTime,
  generateTimeline,
  parseTime,
  resolveDesiredEnd,
  timelineEnd,
  timelineInputSchema,
  type TimelineItem,
} from "@/lib/tools/timeline";
import { Fieldset, NumberField, TextField, parseNumber } from "./fields";
import { ToolActions } from "./actions";
import { getToolLabels } from "./labels";

export default function TimelineTool({ lang }: { lang: Lang }) {
  const L = getToolLabels(lang);
  const T = L.timeline;
  const [f, setF] = useState({ ceremonyStart: "16:00", ceremonyDuration: "45", travelDuration: "20", photoDuration: "45", cocktailDuration: "90", mealDuration: "150", desiredEnd: "01:00" });
  const [entertainment, setEntertainment] = useState(() => T.defaultEntertainment.map((label, i) => ({ label, duration: String([15, 15, 180][i] ?? 30) })));
  const [items, setItems] = useState<TimelineItem[] | null>(null);
  const [error, setError] = useState<string | undefined>();
  const set = (k: keyof typeof f) => (v: string) => setF((p) => ({ ...p, [k]: v }));

  const generate = () => {
    const parsed = timelineInputSchema.safeParse({
      ceremonyStart: f.ceremonyStart,
      ceremonyDuration: parseNumber(f.ceremonyDuration),
      travelDuration: parseNumber(f.travelDuration),
      photoDuration: parseNumber(f.photoDuration),
      cocktailDuration: parseNumber(f.cocktailDuration),
      mealDuration: parseNumber(f.mealDuration),
      entertainment: entertainment.map((e) => ({ label: e.label, duration: parseNumber(e.duration) })),
      desiredEnd: f.desiredEnd,
    });
    if (!parsed.success) return setError(L.shared.invalid);
    setError(undefined);
    setItems(generateTimeline(parsed.data));
  };

  const desiredEnd = /^\d{2}:\d{2}$/.test(f.desiredEnd) && /^\d{2}:\d{2}$/.test(f.ceremonyStart) ? resolveDesiredEnd(f.ceremonyStart, f.desiredEnd) : undefined;
  const issues = items ? detectIssues(items, desiredEnd) : [];
  const label = (i: TimelineItem) => i.label ?? T.kinds[i.kind];
  const ceremonyStart = items?.[0]?.start ?? 0;

  const updateItem = (id: string, patch: Partial<TimelineItem>) => setItems((prev) => prev?.map((i) => (i.id === id ? { ...i, ...patch } : i)) ?? null);
  const setStart = (item: TimelineItem, value: string) => {
    if (!/^\d{2}:\d{2}$/.test(value)) return;
    let start = parseTime(value);
    // Keep after-midnight times on the following day relative to the ceremony.
    if (start < ceremonyStart - 120) start += 1440;
    updateItem(item.id, { start });
  };

  return (
    <div className="space-y-8">
      <div className="no-print space-y-6">
        <Fieldset legend={T.generate}>
          <TextField type="time" label={T.ceremonyStart} value={f.ceremonyStart} onChange={set("ceremonyStart")} />
          <NumberField label={T.ceremonyDuration} value={f.ceremonyDuration} onChange={set("ceremonyDuration")} min={5} step={5} suffix={T.minutes} />
          <NumberField label={T.travel} value={f.travelDuration} onChange={set("travelDuration")} min={0} step={5} suffix={T.minutes} />
          <NumberField label={T.photos} value={f.photoDuration} onChange={set("photoDuration")} min={0} step={5} suffix={T.minutes} />
          <NumberField label={T.cocktail} value={f.cocktailDuration} onChange={set("cocktailDuration")} min={0} step={5} suffix={T.minutes} />
          <NumberField label={T.meal} value={f.mealDuration} onChange={set("mealDuration")} min={15} step={5} suffix={T.minutes} />
          <TextField type="time" label={T.desiredEnd} value={f.desiredEnd} onChange={set("desiredEnd")} />
        </Fieldset>
        <fieldset className="border border-border bg-white p-5 md:p-6">
          <legend className="px-2 font-display text-xl">{T.entertainmentTitle}</legend>
          <ul className="space-y-3">
            {entertainment.map((e, i) => (
              <li key={i} className="grid grid-cols-[1fr_8rem_auto] items-end gap-3">
                <TextField label={`${T.entertainmentLabel} ${i + 1}`} value={e.label} onChange={(v) => setEntertainment((p) => p.map((x, j) => (j === i ? { ...x, label: v.slice(0, 80) } : x)))} />
                <NumberField label={T.duration} value={e.duration} onChange={(v) => setEntertainment((p) => p.map((x, j) => (j === i ? { ...x, duration: v } : x)))} min={5} step={5} suffix={T.minutes} />
                <button type="button" className="mb-1 p-2 text-muted hover:text-charcoal" aria-label={`${T.remove}: ${e.label}`} onClick={() => setEntertainment((p) => p.filter((_, j) => j !== i))}>
                  <Trash2 aria-hidden className="size-4" />
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className="mt-3 inline-flex items-center gap-1 text-sm text-olive-text hover:text-charcoal" onClick={() => setEntertainment((p) => (p.length < 20 ? [...p, { label: T.kinds.custom, duration: "30" }] : p))}>
            <Plus aria-hidden className="size-4" /> {T.addItem}
          </button>
        </fieldset>
        <button type="button" className="btn btn-primary" onClick={generate}>{T.generate}</button>
        {error && <p role="alert" className="field-error">{error}</p>}
      </div>

      {items && (
        <section aria-labelledby="timeline-results" className="space-y-6">
          <h2 id="timeline-results" className="text-display-md">{L.shared.results}</h2>
          <div aria-live="polite">
            {issues.length === 0 ? (
              <p className="border-l-2 border-olive bg-white p-4 text-sm">{T.noIssues}</p>
            ) : (
              <ul className="space-y-2">
                {issues.map((issue, i) => {
                  const text =
                    issue.type === "overlap"
                      ? interpolate(T.issues.overlap, { first: label(items.find((x) => x.id === issue.firstId)!), second: label(items.find((x) => x.id === issue.secondId)!), minutes: issue.minutes })
                      : issue.type === "tooLong"
                        ? T.issues.tooLong
                        : interpolate(T.issues[issue.type], { minutes: issue.minutes });
                  return <li key={i} role="alert" className="border-l-2 border-[#a3362a] bg-white p-3 text-sm">{text}</li>;
                })}
              </ul>
            )}
          </div>
          <ol className="divide-y divide-border border-y border-border">
            {[...items].sort((a, b) => a.start - b.start).map((item) => (
              <li key={item.id} className={`grid items-center gap-3 py-3 sm:grid-cols-[7rem_7rem_1fr] ${item.parallel ? "pl-4 text-muted" : ""}`}>
                <div>
                  <label htmlFor={`start-${item.id}`} className="sr-only">{`${T.start}: ${label(item)}`}</label>
                  <input id={`start-${item.id}`} type="time" className="field-input min-h-9 py-1" value={formatTime(item.start)} onChange={(e) => setStart(item, e.target.value)} />
                </div>
                <div className="flex items-center gap-2">
                  <label htmlFor={`dur-${item.id}`} className="sr-only">{`${T.duration}: ${label(item)}`}</label>
                  <input id={`dur-${item.id}`} type="number" min={5} step={5} className="field-input min-h-9 w-20 py-1" value={item.duration} onChange={(e) => updateItem(item.id, { duration: Math.max(1, Number(e.target.value) || 1) })} />
                  <span className="text-xs">{T.minutes}</span>
                </div>
                <p>
                  <span className="font-medium text-charcoal">{label(item)}</span>
                  <span className="ml-2 text-sm text-muted">{formatTime(item.start)}–{formatTime(item.start + item.duration)}</span>
                </p>
              </li>
            ))}
          </ol>
          <p className="text-sm text-muted">{T.end}: {formatTime(timelineEnd(items))}</p>
          <ToolActions
            labels={L.shared}
            onReset={() => setItems(null)}
            csv={{
              filename: lang === "pt" ? "cronograma-casamento.csv" : "wedding-timeline.csv",
              rows: () => [
                [T.start, T.end, T.duration, ""],
                ...[...items].sort((a, b) => a.start - b.start).map((i) => [formatTime(i.start), formatTime(i.start + i.duration), i.duration, label(i)]),
              ],
            }}
          />
        </section>
      )}
    </div>
  );
}
