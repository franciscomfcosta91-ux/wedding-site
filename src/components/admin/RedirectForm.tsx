"use client";

import { useActionState } from "react";
import { createRedirect, type RedirectState } from "@/app/admin/(panel)/redirects/actions";

export function RedirectForm() {
  const [state, action, pending] = useActionState<RedirectState, FormData>(createRedirect, {});
  return (
    <form action={action} className="grid gap-3">
      <div>
        <label className="field-label" htmlFor="from">De (caminho antigo)</label>
        <input id="from" name="from" required placeholder="/pt/caminho-antigo" className="field-input font-mono" />
      </div>
      <div>
        <label className="field-label" htmlFor="to">Para (caminho atual)</label>
        <input id="to" name="to" required placeholder="/pt/planeamento/novo-artigo" className="field-input font-mono" />
      </div>
      {state.error && <p role="alert" className="field-error">{state.error}</p>}
      {state.ok && <p role="status" className="text-sm text-muted">Criado.</p>}
      <button type="submit" className="btn btn-primary w-fit" disabled={pending}>Criar</button>
    </form>
  );
}
