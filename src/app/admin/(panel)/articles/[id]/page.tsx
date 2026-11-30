import Link from "next/link";
import { requireAdmin } from "@/lib/auth/dal";
import { loadEditorData } from "@/lib/admin/articles";
import { ArticleEditor } from "@/components/admin/ArticleEditor";

export const instant = false;

export default async function EditArticlePage({ params }: PageProps<"/admin/articles/[id]">) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  const data = await loadEditorData(supabase, id);
  return (
    <>
      <p className="mb-4 text-sm"><Link className="link" href="/admin/articles">← Artigos</Link></p>
      {/* key forces a fresh editor after restores/redirects */}
      <ArticleEditor key={data.article.expectedUpdatedAt} data={data} />
    </>
  );
}
