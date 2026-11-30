import type { ReactNode } from "react";

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function Card({ title, children, className = "" }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`border border-border bg-white p-5 ${className}`}>
      {title && <h2 className="mb-3 font-sans text-sm font-semibold uppercase tracking-wider text-muted">{title}</h2>}
      {children}
    </section>
  );
}

const statusStyles: Record<string, string> = {
  draft: "bg-[#efece6] text-charcoal",
  scheduled: "bg-[#e3e9f2] text-[#26405f]",
  published: "bg-[#e4ebdd] text-[#3a4a2c]",
  archived: "bg-[#eee] text-muted",
};
export const statusLabels: Record<string, string> = {
  draft: "Rascunho",
  scheduled: "Agendado",
  published: "Publicado",
  archived: "Arquivado",
};

export function StatusBadge({ status }: { status: string }) {
  return <span className={`inline-block px-2 py-0.5 text-xs font-medium ${statusStyles[status] ?? ""}`}>{statusLabels[status] ?? status}</span>;
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("pt-PT", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Lisbon" }).format(new Date(iso));
}
