import { requireAdmin } from "@/lib/auth/dal";
import { mediaPublicUrl } from "@/lib/supabase/public";
import { PageHeader } from "@/components/admin/ui";
import { MediaLibrary } from "@/components/admin/MediaLibrary";

export const instant = false;

export default async function MediaPage({ searchParams }: PageProps<"/admin/media">) {
  const { supabase } = await requireAdmin();
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw ?? "").replace(/[^\p{L}\p{N}\s-]/gu, " ").trim().slice(0, 100);
  let query = supabase.from("media").select("*").order("created_at", { ascending: false }).limit(200);
  if (q) query = query.or(`alt_pt.ilike.%${q}%,alt_en.ilike.%${q}%,credit.ilike.%${q}%,copyright_owner.ilike.%${q}%`);
  const { data } = await query;
  const items = (data ?? []).map((m) => ({ ...m, url: mediaPublicUrl(m.storage_path) ?? "" }));
  return (
    <>
      <PageHeader title="Imagens" description="Use apenas imagens originais, licenciadas ou expressamente autorizadas." />
      <form role="search" className="mb-4 flex max-w-md gap-2">
        <label htmlFor="q" className="sr-only">Pesquisar imagens</label>
        <input id="q" name="q" defaultValue={q} className="field-input" placeholder="Pesquisar por texto alternativo, crédito ou titular" />
        <button type="submit" className="btn btn-secondary">Pesquisar</button>
      </form>
      <MediaLibrary items={items} />
    </>
  );
}
