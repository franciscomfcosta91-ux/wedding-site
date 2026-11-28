"use client";

import { useState } from "react";
import { z } from "zod";
import { Pencil, Plus, Trash2 } from "lucide-react";
import type { Lang } from "@/i18n/config";
import { formatDate, interpolate } from "@/i18n";
import {
  checklistInputSchema,
  generateChecklist,
  guestSizes,
  progressLevels,
  weddingTypes,
  type ChecklistGroupKey,
  type ChecklistInput,
} from "@/lib/tools/checklist";
import { Fieldset, SelectField, TextField } from "./fields";
import { ToolActions } from "./actions";
import { getToolLabels } from "./labels";
import { useLocalState } from "./storage";

const STORAGE_KEY = "tool.checklist";
const STORAGE_VERSION = 1;

const groupKeys = ["catchUp", "12plus", "9to12", "6to9", "3to6", "1to3", "lastMonth", "lastWeek"] as const;

const savedSchema = z.object({
  input: checklistInputSchema,
  monthsRemaining: z.number(),
  tasks: z
    .array(
      z.object({
        id: z.string().max(64),
        group: z.enum(groupKeys),
        label: z.string().max(300),
        dueDate: z.string().max(10),
        done: z.boolean(),
      }),
    )
    .max(500),
});
type Saved = z.infer<typeof savedSchema>;
const storedSchema = savedSchema.nullable();
type Task = Saved["tasks"][number];

let customCounter = 0;
function newTaskId(): string {
  customCounter += 1;
  return `custom-${Date.now().toString(36)}-${customCounter}`;
}

function defaultDate(): string {
  const d = new Date();
  d.setFullYear(d.getFullYear() + 1);
  return d.toISOString().slice(0, 10);
}

export default function ChecklistTool({ lang }: { lang: Lang }) {
  const L = getToolLabels(lang);
  const [saved, setSaved, clear, storageOk] = useLocalState<Saved | null>(STORAGE_KEY, STORAGE_VERSION, storedSchema, null);
  const [input, setInput] = useState<ChecklistInput>({ weddingDate: "", weddingType: "civil", guestSize: "medium", progress: "starting" });
  const [error, setError] = useState<string | undefined>();
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");

  const generate = () => {
    const date = input.weddingDate || defaultDate();
    const parsed = checklistInputSchema.safeParse({ ...input, weddingDate: date });
    if (!parsed.success) return setError(L.shared.errors.invalidDate);
    const result = generateChecklist(parsed.data, lang, new Date());
    if (!result.ok) return setError(L.shared.errors[result.error]);
    setError(undefined);
    setSaved({
      input: parsed.data,
      monthsRemaining: result.monthsRemaining,
      tasks: result.groups.flatMap((g) => g.tasks.map((t) => ({ id: t.id, group: g.key, label: t.label, dueDate: t.dueDate, done: t.done }))),
    });
  };

  const updateTask = (id: string, patch: Partial<Task>) =>
    setSaved((prev) => (prev ? { ...prev, tasks: prev.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)) } : prev));
  const removeTask = (id: string) => setSaved((prev) => (prev ? { ...prev, tasks: prev.tasks.filter((t) => t.id !== id) } : prev));
  const addTask = (group: ChecklistGroupKey) => {
    const id = newTaskId();
    setSaved((prev) => (prev ? { ...prev, tasks: [...prev.tasks, { id, group, label: L.checklist.newTask, dueDate: "", done: false }] } : prev));
    setEditing(id);
    setDraft(L.checklist.newTask);
  };

  const done = saved?.tasks.filter((t) => t.done).length ?? 0;

  return (
    <div className="space-y-8">
      <div className="no-print">
        <Fieldset legend={L.checklist.generate}>
          <TextField type="date" label={L.checklist.date} value={input.weddingDate} onChange={(v) => setInput((p) => ({ ...p, weddingDate: v }))} error={error} />
          <SelectField label={L.checklist.type} value={input.weddingType} onChange={(v) => setInput((p) => ({ ...p, weddingType: v }))} options={weddingTypes.map((v) => ({ value: v, label: L.checklist.types[v] }))} />
          <SelectField label={L.checklist.size} value={input.guestSize} onChange={(v) => setInput((p) => ({ ...p, guestSize: v }))} options={guestSizes.map((v) => ({ value: v, label: L.checklist.sizes[v] }))} />
          <SelectField label={L.checklist.progress} value={input.progress} onChange={(v) => setInput((p) => ({ ...p, progress: v }))} options={progressLevels.map((v) => ({ value: v, label: L.checklist.progressLevels[v] }))} />
          <div className="sm:col-span-2">
            <button type="button" className="btn btn-primary" onClick={generate}>{L.checklist.generate}</button>
          </div>
        </Fieldset>
        <p className="mt-3 text-sm text-muted">{storageOk ? L.common.savedLocally : L.common.storageUnavailable}</p>
      </div>

      {saved && (
        <section aria-labelledby="checklist-results" className="space-y-8">
          <div>
            <h2 id="checklist-results" className="text-display-md">{L.shared.results}</h2>
            <p className="mt-2 text-muted">
              {formatDate(lang, `${saved.input.weddingDate}T12:00:00Z`)} · {interpolate(L.checklist.monthsLeft, { months: saved.monthsRemaining })} ·{" "}
              <span aria-live="polite">{interpolate(L.checklist.progressCount, { done, total: saved.tasks.length })}</span>
            </p>
          </div>
          {groupKeys.map((g) => {
            const tasks = saved.tasks.filter((t) => t.group === g);
            if (tasks.length === 0 && g === "catchUp") return null;
            return (
              <section key={g} aria-labelledby={`group-${g}`} className="border-t border-border pt-5">
                <h3 id={`group-${g}`} className={`text-2xl ${g === "catchUp" ? "text-[#a3362a]" : ""}`}>{L.checklist.groups[g]}</h3>
                <ul className="mt-3 divide-y divide-border">
                  {tasks.map((t) => (
                    <li key={t.id} className="flex flex-wrap items-center gap-3 py-2">
                      <input
                        id={`task-${t.id}`}
                        type="checkbox"
                        className="size-5 accent-[#555e4a]"
                        checked={t.done}
                        onChange={(e) => updateTask(t.id, { done: e.target.checked })}
                      />
                      {editing === t.id ? (
                        <form
                          className="flex flex-1 gap-2"
                          onSubmit={(e) => { e.preventDefault(); updateTask(t.id, { label: draft.trim().slice(0, 300) || t.label }); setEditing(null); }}
                        >
                          <label htmlFor={`edit-${t.id}`} className="sr-only">{L.checklist.edit}</label>
                          <input id={`edit-${t.id}`} className="field-input min-h-9 py-1" value={draft} maxLength={300} autoFocus onChange={(e) => setDraft(e.target.value)} />
                          <button className="btn btn-secondary min-h-9 py-1" type="submit">{L.checklist.save}</button>
                        </form>
                      ) : (
                        <label htmlFor={`task-${t.id}`} className={`flex-1 ${t.done ? "text-muted line-through" : ""}`}>
                          {t.label}
                          {t.dueDate && <span className="ml-2 text-xs text-muted">{L.checklist.due} {formatDate(lang, `${t.dueDate}T12:00:00Z`)}</span>}
                        </label>
                      )}
                      <span className="no-print flex gap-1">
                        <button type="button" className="p-2 text-muted hover:text-charcoal" aria-label={`${L.checklist.edit}: ${t.label}`} onClick={() => { setEditing(t.id); setDraft(t.label); }}>
                          <Pencil aria-hidden className="size-4" />
                        </button>
                        <button type="button" className="p-2 text-muted hover:text-charcoal" aria-label={`${L.checklist.remove}: ${t.label}`} onClick={() => removeTask(t.id)}>
                          <Trash2 aria-hidden className="size-4" />
                        </button>
                      </span>
                    </li>
                  ))}
                </ul>
                <button type="button" className="no-print mt-2 inline-flex items-center gap-1 text-sm text-olive-text hover:text-charcoal" onClick={() => addTask(g)}>
                  <Plus aria-hidden className="size-4" /> {L.checklist.addTask}
                </button>
              </section>
            );
          })}
          <ToolActions
            labels={L.shared}
            onReset={() => { if (window.confirm(L.checklist.resetConfirm)) clear(); }}
            csv={{
              filename: lang === "pt" ? "checklist-casamento.csv" : "wedding-checklist.csv",
              rows: () => [
                ["", L.checklist.due, L.common.category, "✓"],
                ...saved.tasks.map((t) => [t.label, t.dueDate, L.checklist.groups[t.group], t.done ? "✓" : ""]),
              ],
            }}
          />
        </section>
      )}
    </div>
  );
}
