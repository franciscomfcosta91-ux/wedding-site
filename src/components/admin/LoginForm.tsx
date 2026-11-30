"use client";

import { useActionState } from "react";
import { signIn, type LoginState } from "@/app/admin/actions-auth";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(signIn, {});
  return (
    <form action={action} className="mt-6 space-y-4">
      <div>
        <label htmlFor="email" className="field-label">Email</label>
        <input id="email" name="email" type="email" autoComplete="username" required className="field-input" />
      </div>
      <div>
        <label htmlFor="password" className="field-label">Palavra-passe</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required minLength={8} className="field-input" />
      </div>
      {state.error && <p role="alert" className="field-error">{state.error}</p>}
      <button type="submit" className="btn btn-primary w-full" disabled={pending}>{pending ? "A entrar…" : "Entrar"}</button>
    </form>
  );
}
