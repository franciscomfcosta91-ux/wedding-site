import { LoginForm } from "@/components/admin/LoginForm";

const errors: Record<string, string> = {
  unconfigured: "O Supabase ainda não está configurado neste ambiente.",
  forbidden: "Esta conta não tem acesso de administração.",
};

export default async function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  const { error } = await searchParams;
  const message = typeof error === "string" ? errors[error] : undefined;
  return (
    <main className="flex min-h-dvh items-center justify-center p-5">
      <div className="w-full max-w-sm border border-border bg-white p-8">
        <h1 className="text-3xl">Administração</h1>
        <p className="mt-2 text-sm text-muted">Acesso reservado ao administrador.</p>
        {message && <p role="alert" className="field-error mt-4">{message}</p>}
        <LoginForm />
      </div>
    </main>
  );
}

export const instant = false;
