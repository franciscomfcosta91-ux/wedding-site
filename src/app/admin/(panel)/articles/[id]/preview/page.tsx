import { requireAdmin } from "@/lib/auth/dal";
import { previewDetail } from "@/lib/admin/articles";
import { ArticleView } from "@/views/ArticleView";

export const instant = false;

/** Private preview of any version (draft, scheduled…). Never cached, never indexed. */
export default async function PreviewPage({ params }: PageProps<"/admin/articles/[id]/preview">) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  const article = await previewDetail(supabase, id);
  return (
    <div className="-m-5 bg-ivory md:-m-8">
      <p className="bg-charcoal px-5 py-2 text-center text-sm text-ivory">Pré-visualização privada — {article.lang.toUpperCase()}</p>
      <div lang={article.lang === "pt" ? "pt-PT" : "en"}>
        <ArticleView lang={article.lang} article={article} />
      </div>
    </div>
  );
}
