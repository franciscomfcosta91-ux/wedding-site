import Link from "next/link";
import { requireAdmin } from "@/lib/auth/dal";
import { reviewCutoffIso } from "@/lib/admin/dates";
import { categoryKeys } from "@/i18n/routes";
import { getDictionary } from "@/i18n";
import { PageHeader, StatusBadge, formatDateTime } from "@/components/admin/ui";
import { createArticle } from "./actions";

export const instant = false;

const PAGE_SIZE = 50;
const pt = getDictionary("pt");

function one(v: string | string[] | undefined): string {
  return (Array.isArray(v) ? v[0] : v) ?? "";
}

export default async function ArticlesPage({ searchParams }: PageProps<"/admin/articles">) {
  const { supabase } = await requireAdmin();
  const sp = await searchParams;
  const q = one(sp.q).trim().slice(0, 100);
  const status = one(sp.status);
  const lang = one(sp.lang);
  const category = one(sp.category);
  const filter = one(sp.filter);
  const page = Math.max(1, Number(one(sp.page)) || 1);

  let query = supabase
    .from("articles")
    .select("id, title, slug, lang, category, status, published_at, updated_at, needs_review, translation_group_id", { count: "exact" });
  // Only letters, digits, spaces and hyphens reach the PostgREST filter string.
  const term = q.replace(/[^\p{L}\p{N}\s-]/gu, " ").trim();
  if (term) query = query.or(`title.ilike.%${term}%,slug.ilike.%${term}%`);
  if (["draft", "scheduled", "published", "archived"].includes(status)) query = query.eq("status", status);
  if (lang === "pt" || lang === "en") query = query.eq("lang", lang);
  if ((categoryKeys as readonly string[]).includes(category)) query = query.eq("category", category);
  if (filter === "review") {
    const cutoff = reviewCutoffIso();
    query = query.or(`needs_review.eq.true,last_reviewed_at.lt.${cutoff}`);
  }
  const { data, count } = await query.order("updated_at", { ascending: false }).range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  // Translation status for the listed groups.
  const groupIds = [...new Set((data ?? []).map((a) => a.translation_group_id))];
  const { data: siblings } = groupIds.length
    ? await supabase.from("articles").select("translation_group_id, lang, status").in("translation_group_id", groupIds)
    : { data: [] };
  const langsByGroup = new Map<string, string[]>();
  for (const s of siblings ?? []) langsByGroup.set(s.translation_group_id, [...(langsByGroup.get(s.translation_group_id) ?? []), s.lang]);

  let rows = data ?? [];
  if (filter === "missing-translation") rows = rows.filter((a) => (langsByGroup.get(a.translation_group_id) ?? []).length < 2);
  const pages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));
  const qs = (patch: Record<string, string>) => {
    const p = new URLSearchParams({ q, status, lang, category, filter, ...patch });
    for (const [k, v] of [...p.entries()]) if (!v) p.delete(k);
    return `?${p.toString()}`;
  };

  return (
    <>
      <PageHeader
        title="Artigos"
        description={`${count ?? 0} artigos`}
        actions={
          <form action={createArticle} className="flex gap-2">
            <label className="sr-only" htmlFor="new-lang">Idioma</label>
            <select id="new-lang" name="lang" className="field-input w-auto">
              <option value="pt">PT</option>
              <option value="en">EN</option>
            </select>
            <label className="sr-only" htmlFor="new-category">Categoria</label>
            <select id="new-category" name="category" className="field-input w-auto">
              {categoryKeys.map((k) => <option key={k} value={k}>{pt.nav[k]}</option>)}
            </select>
            <button className="btn btn-primary" type="submit">Novo artigo</button>
          </form>
        }
      />
      <form className="mb-4 grid gap-2 border border-border bg-white p-3 sm:grid-cols-2 lg:grid-cols-6" role="search">
        <label className="sr-only" htmlFor="q">Pesquisar</label>
        <input id="q" name="q" defaultValue={q} placeholder="Pesquisar título ou slug" className="field-input lg:col-span-2" />
        <select name="status" defaultValue={status} className="field-input" aria-label="Estado">
          <option value="">Todos os estados</option>
          <option value="draft">Rascunho</option>
          <option value="scheduled">Agendado</option>
          <option value="published">Publicado</option>
          <option value="archived">Arquivado</option>
        </select>
        <select name="lang" defaultValue={lang} className="field-input" aria-label="Idioma">
          <option value="">Ambos os idiomas</option>
          <option value="pt">PT</option>
          <option value="en">EN</option>
        </select>
        <select name="category" defaultValue={category} className="field-input" aria-label="Categoria">
          <option value="">Todas as categorias</option>
          {categoryKeys.map((k) => <option key={k} value={k}>{pt.nav[k]}</option>)}
        </select>
        <select name="filter" defaultValue={filter} className="field-input" aria-label="Filtro">
          <option value="">Sem filtro</option>
          <option value="missing-translation">Tradução em falta</option>
          <option value="review">A precisar de revisão</option>
        </select>
        <button className="btn btn-secondary lg:col-start-6" type="submit">Filtrar</button>
      </form>
      <div className="overflow-x-auto border border-border bg-white">
        <table className="w-full min-w-[50rem] text-sm">
          <thead className="text-left text-muted">
            <tr className="border-b border-border">
              <th scope="col" className="p-3">Título</th>
              <th scope="col" className="p-3">Idioma</th>
              <th scope="col" className="p-3">Categoria</th>
              <th scope="col" className="p-3">Estado</th>
              <th scope="col" className="p-3">Publicação</th>
              <th scope="col" className="p-3">Atualizado</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr><td colSpan={6} className="p-6 text-center text-muted">Nenhum artigo encontrado.</td></tr>
            )}
            {rows.map((a) => {
              const groupLangs = langsByGroup.get(a.translation_group_id) ?? [];
              return (
                <tr key={a.id} className="border-b border-border last:border-0 hover:bg-ivory">
                  <td className="p-3">
                    <Link className="font-medium hover:underline" href={`/admin/articles/${a.id}`}>{a.title}</Link>
                    <span className="block text-xs text-muted">/{a.slug}{a.needs_review && " · a rever"}</span>
                  </td>
                  <td className="p-3 uppercase">
                    {a.lang}
                    {groupLangs.length < 2 && <span className="ml-1 text-xs normal-case text-[#a3362a]">(sem tradução)</span>}
                  </td>
                  <td className="p-3">{pt.nav[a.category as keyof typeof pt.nav]}</td>
                  <td className="p-3"><StatusBadge status={a.status} /></td>
                  <td className="p-3">{formatDateTime(a.published_at)}</td>
                  <td className="p-3">{formatDateTime(a.updated_at)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <nav aria-label="Paginação" className="mt-4 flex gap-3 text-sm">
          {page > 1 && <Link className="link" href={qs({ page: String(page - 1) })}>Anterior</Link>}
          <span>{page} / {pages}</span>
          {page < pages && <Link className="link" href={qs({ page: String(page + 1) })}>Seguinte</Link>}
        </nav>
      )}
    </>
  );
}
