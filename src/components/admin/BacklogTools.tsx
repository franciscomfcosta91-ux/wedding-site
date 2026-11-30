"use client";

import { useActionState, useState, useTransition } from "react";
import { importInitialBacklog, importKeywordData, type BacklogState } from "@/app/admin/(panel)/backlog/actions";

export function BacklogTools() {
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [kw, kwAction, kwPending] = useActionState<BacklogState, FormData>(importKeywordData, {});
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="border border-border bg-white p-4 text-sm">
        <p>Importa os tópicos iniciais propostos (PT e EN). Não altera tópicos existentes.</p>
        <button type="button" className="btn btn-secondary mt-3" disabled={pending} onClick={() => start(async () => { const r = await importInitialBacklog(); setMsg(r.message ?? r.error ?? null); })}>Importar tópicos iniciais</button>
        {msg && <p role="status" className="mt-2 text-muted">{msg}</p>}
      </div>
      <form action={kwAction} className="border border-border bg-white p-4 text-sm">
        <label htmlFor="csv" className="field-label">Dados reais de keywords (CSV: idioma,keyword,volume,fonte)</label>
        <textarea id="csv" name="csv" className="field-input min-h-20 font-mono text-xs" placeholder="pt,quanto custa um casamento,1900,Google Keyword Planner 2026-11" />
        <button className="btn btn-secondary mt-2" type="submit" disabled={kwPending}>Importar</button>
        {(kw.message || kw.error) && <p role="status" className="mt-2 text-muted">{kw.message ?? kw.error}</p>}
      </form>
    </div>
  );
}
