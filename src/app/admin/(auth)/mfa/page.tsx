import { redirect } from "next/navigation";
import { getAdminState } from "@/lib/auth/dal";
import { MfaForm } from "@/components/admin/MfaForm";

export default async function MfaPage() {
  const state = await getAdminState();
  if (state.status === "ok") redirect("/admin");
  if (state.status !== "needsMfaEnrollment" && state.status !== "needsMfaChallenge") {
    redirect(state.status === "anonymous" ? "/admin/login" : `/admin/login?error=${state.status}`);
  }
  return (
    <main className="flex min-h-dvh items-center justify-center p-5">
      <div className="w-full max-w-md border border-border bg-white p-8">
        <h1 className="text-3xl">Verificação em dois passos</h1>
        <MfaForm mode={state.status === "needsMfaEnrollment" ? "enroll" : "challenge"} />
      </div>
    </main>
  );
}

export const instant = false;
