"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createAdminBrowserClient } from "@/lib/supabase/browser";

/**
 * TOTP enrolment (first login) and challenge (every login). Uses the browser
 * client so the upgraded aal2 session is written to the auth cookies.
 */
export function MfaForm({ mode }: { mode: "enroll" | "challenge" }) {
  const router = useRouter();
  const [factorId, setFactorId] = useState<string | null>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const supabase = createAdminBrowserClient();
    let cancelled = false;
    (async () => {
      if (mode === "enroll") {
        // Remove abandoned, unverified factors before creating a new one.
        const { data: list } = await supabase.auth.mfa.listFactors();
        for (const f of list?.all ?? []) {
          if (f.status === "unverified") await supabase.auth.mfa.unenroll({ factorId: f.id });
        }
        const { data, error } = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: `admin-${Date.now()}` });
        if (cancelled) return;
        if (error || !data) return setError("Não foi possível iniciar a configuração da autenticação.");
        setFactorId(data.id);
        setQr(data.totp.qr_code);
        setSecret(data.totp.secret);
      } else {
        const { data } = await supabase.auth.mfa.listFactors();
        if (cancelled) return;
        const totp = data?.totp.find((f) => f.status === "verified");
        if (!totp) return setError("Nenhum fator de autenticação verificado encontrado.");
        setFactorId(totp.id);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [mode]);

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    if (!factorId) return;
    setBusy(true);
    setError(null);
    const supabase = createAdminBrowserClient();
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code: code.trim() });
    setBusy(false);
    if (error) return setError("Código inválido. Tente novamente.");
    router.replace("/admin");
    router.refresh();
  }

  return (
    <div className="mt-4 space-y-5">
      {mode === "enroll" ? (
        <>
          <p className="text-sm text-muted">
            Para proteger o painel, configure uma aplicação de autenticação (por exemplo, 1Password, Google Authenticator ou Authy). Leia o código QR e introduza o código de 6 dígitos.
          </p>
          {qr && (
            // eslint-disable-next-line @next/next/no-img-element -- data URI SVG from Supabase
            <img src={qr} alt="Código QR para a aplicação de autenticação" width={200} height={200} className="mx-auto border border-border" />
          )}
          {secret && <p className="break-all text-center font-mono text-xs text-muted">{secret}</p>}
        </>
      ) : (
        <p className="text-sm text-muted">Introduza o código de 6 dígitos da sua aplicação de autenticação.</p>
      )}
      <form onSubmit={verify} className="space-y-4">
        <div>
          <label htmlFor="code" className="field-label">Código</label>
          <input
            id="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            required
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            className="field-input text-center font-mono text-2xl tracking-[0.3em]"
          />
        </div>
        {error && <p role="alert" className="field-error">{error}</p>}
        <button type="submit" className="btn btn-primary w-full" disabled={busy || !factorId}>{busy ? "A verificar…" : "Verificar"}</button>
      </form>
    </div>
  );
}
