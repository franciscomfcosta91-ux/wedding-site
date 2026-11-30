import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/dal";
import { PageHeader } from "@/components/admin/ui";
import { AffiliateForm } from "@/components/admin/AffiliateForm";

export const instant = false;

export default async function AffiliateEditPage({ params }: PageProps<"/admin/affiliates/[id]">) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  const isNew = id === "new";
  if (!isNew && !/^[0-9a-f-]{36}$/.test(id)) notFound();
  const [{ data: link }, { data: media }] = await Promise.all([
    isNew ? Promise.resolve({ data: null }) : supabase.from("affiliate_links").select("*").eq("id", id).maybeSingle(),
    supabase.from("media").select("id, alt_pt").order("created_at", { ascending: false }).limit(300),
  ]);
  if (!isNew && !link) notFound();
  return (
    <>
      <p className="mb-4 text-sm"><Link className="link" href="/admin/affiliates">← Links de afiliados</Link></p>
      <PageHeader title={isNew ? "Novo link de afiliado" : link!.internal_label} />
      <AffiliateForm id={isNew ? null : id} link={link} media={media ?? []} />
    </>
  );
}
