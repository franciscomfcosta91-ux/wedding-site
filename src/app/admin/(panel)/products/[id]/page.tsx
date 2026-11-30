import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/dal";
import { mediaPublicUrl } from "@/lib/supabase/public";
import { PageHeader } from "@/components/admin/ui";
import { ProductForm } from "@/components/admin/ProductForm";

export const instant = false;

export default async function ProductEditPage({ params }: PageProps<"/admin/products/[id]">) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  const isNew = id === "new";
  if (!isNew && !/^[0-9a-f-]{36}$/.test(id)) notFound();
  const [{ data: product }, { data: media }] = await Promise.all([
    isNew ? Promise.resolve({ data: null }) : supabase.from("products").select("*").eq("id", id).maybeSingle(),
    supabase.from("media").select("id, storage_path, alt_pt, alt_en, caption_pt, caption_en, credit, width, height").order("created_at", { ascending: false }).limit(300),
  ]);
  if (!isNew && !product) notFound();
  const sibling = product
    ? (await supabase.from("products").select("id, lang").eq("translation_group_id", product.translation_group_id).neq("id", id).maybeSingle()).data
    : null;
  const mediaOptions = (media ?? []).map((m) => ({ id: m.id, url: mediaPublicUrl(m.storage_path) ?? "", alt: m.alt_pt, caption: m.caption_pt, credit: m.credit, width: m.width, height: m.height }));
  return (
    <>
      <p className="mb-4 text-sm"><Link className="link" href="/admin/products">← Produtos</Link></p>
      <PageHeader title={isNew ? "Novo produto" : product!.title} />
      <ProductForm id={isNew ? null : id} product={product} media={mediaOptions} sibling={sibling} />
    </>
  );
}
