import Link from "next/link";
import { requireAdmin } from "@/lib/auth/dal";
import { loadArticleRow } from "@/lib/admin/articles";
import { PageHeader, formatDateTime } from "@/components/admin/ui";
import { nodeText, type RichNode } from "@/lib/content/rich-text";
import { restoreRevision } from "../../actions";

export const instant = false;

export default async function RevisionsPage({ params }: PageProps<"/admin/articles/[id]/revisions">) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  const article = await loadArticleRow(supabase, id);
  const { data: revisions } = await supabase
    .from("article_revisions")
    .select("id, note, created_at, snapshot")
    .eq("article_id", id)
    .order("created_at", { ascending: false });

  return (
    <>
      <p className="mb-4 text-sm"><Link className="link" href={`/admin/articles/${id}`}>← {article.title}</Link></p>
      <PageHeader title="Histórico de revisões" description="São guardadas as últimas 50 revisões. Restaurar cria primeiro uma revisão do estado atual." />
      {(revisions ?? []).length === 0 ? (
        <p className="text-muted">Ainda não há revisões.</p>
      ) : (
        <ul className="divide-y divide-border border border-border bg-white">
          {(revisions ?? []).map((r) => {
            const snap = r.snapshot as { title?: string; slug?: string; content?: RichNode };
            const words = snap.content ? nodeText(snap.content).split(/\s+/).filter(Boolean).length : 0;
            return (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
                <div>
                  <p className="font-medium">{snap.title}</p>
                  <p className="text-muted">{formatDateTime(r.created_at)} · {r.note ?? "—"} · /{snap.slug} · {words} palavras</p>
                </div>
                <form action={restoreRevision.bind(null, r.id)}>
                  <button type="submit" className="btn btn-secondary">Restaurar</button>
                </form>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
