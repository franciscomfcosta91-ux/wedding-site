"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { RichNode } from "@/lib/content/rich-text";
import { createProductTranslation, saveProduct } from "@/app/admin/(panel)/products/actions";
import { RichTextEditor, type MediaOption } from "./editor/RichTextEditor";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any> | null;

export function ProductForm({ id, product, media, sibling }: { id: string | null; product: Row; media: MediaOption[]; sibling: { id: string; lang: string } | null }) {
  const router = useRouter();
  const [v, setV] = useState({
    lang: (product?.lang as string) ?? "pt",
    slug: (product?.slug as string) ?? "",
    title: (product?.title as string) ?? "",
    excerpt: (product?.excerpt as string) ?? "",
    description: (product?.description as RichNode) ?? { type: "doc", content: [] },
    priceLabel: (product?.price_label as string) ?? "",
    checkoutUrl: (product?.checkout_url as string) ?? "",
    fileFormat: (product?.file_format as string) ?? "",
    coverImageId: (product?.cover_image_id as string) ?? "",
    seoTitle: (product?.seo_title as string) ?? "",
    metaDescription: (product?.meta_description as string) ?? "",
    isFeatured: Boolean(product?.is_featured),
    status: ((product?.status as string) === "scheduled" ? "draft" : (product?.status as string)) ?? "draft",
  });
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();
  const set = <K extends keyof typeof v>(k: K, value: (typeof v)[K]) => {
    setV((p) => ({ ...p, [k]: value }));
    setSaved(false);
  };
  const text = (k: "slug" | "title" | "priceLabel" | "checkoutUrl" | "fileFormat" | "seoTitle", label: string, hint?: string) => (
    <div>
      <label className="field-label" htmlFor={k}>{label}</label>
      <input id={k} className="field-input" value={v[k]} onChange={(e) => set(k, e.target.value)} />
      {hint && <p className="field-hint">{hint}</p>}
    </div>
  );

  return (
    <form
      className="max-w-4xl space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        startTransition(async () => {
          const r = await saveProduct(id, v);
          if (!r.ok) return setError(r.error);
          setError(null);
          setSaved(true);
          if (!id) router.replace(`/admin/products/${r.id}`);
          else router.refresh();
        });
      }}
    >
      <div className="grid gap-4 border border-border bg-white p-5 sm:grid-cols-2">
        {text("title", "Título")}
        {text("slug", "Slug", "Letras minúsculas, números e hífenes.")}
        <div>
          <label className="field-label" htmlFor="lang">Idioma</label>
          <select id="lang" className="field-input" value={v.lang} disabled={Boolean(id)} onChange={(e) => set("lang", e.target.value)}>
            <option value="pt">PT</option>
            <option value="en">EN</option>
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="status">Estado</label>
          <select id="status" className="field-input" value={v.status} onChange={(e) => set("status", e.target.value)}>
            <option value="draft">Rascunho</option>
            <option value="published">Publicado</option>
            <option value="archived">Arquivado</option>
          </select>
        </div>
        {text("priceLabel", "Preço apresentado", "Tal como está no checkout (ex.: 9 €). Confirme que coincide.")}
        {text("fileFormat", "Formato (ex.: PDF, 24 páginas)")}
        <div className="sm:col-span-2">{text("checkoutUrl", "Link de compra externo (https)", "Ex.: https://<criador>.gumroad.com/l/<produto>")}</div>
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor="excerpt">Resumo</label>
          <textarea id="excerpt" className="field-input min-h-20" value={v.excerpt} onChange={(e) => set("excerpt", e.target.value)} />
        </div>
        <div>
          <label className="field-label" htmlFor="cover">Imagem de capa</label>
          <select id="cover" className="field-input" value={v.coverImageId} onChange={(e) => set("coverImageId", e.target.value)}>
            <option value="">—</option>
            {media.map((m) => <option key={m.id} value={m.id}>{m.alt}</option>)}
          </select>
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={v.isFeatured} onChange={(e) => set("isFeatured", e.target.checked)} /> Em destaque</label>
        {text("seoTitle", "Título SEO")}
        <div>
          <label className="field-label" htmlFor="metaDescription">Meta description</label>
          <textarea id="metaDescription" className="field-input min-h-16" value={v.metaDescription} onChange={(e) => set("metaDescription", e.target.value)} />
        </div>
      </div>
      <div>
        <p className="field-label">Descrição</p>
        <RichTextEditor initial={v.description} onChange={(doc) => set("description", doc)} media={media} affiliates={[]} products={[]} />
      </div>
      {error && <p role="alert" className="field-error">{error}</p>}
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="btn btn-primary" disabled={pending}>{pending ? "A guardar…" : "Guardar"}</button>
        {saved && <span className="text-sm text-muted">Guardado.</span>}
        {id && (sibling ? (
          <Link className="link text-sm" href={`/admin/products/${sibling.id}`}>Abrir versão {sibling.lang.toUpperCase()}</Link>
        ) : (
          <button type="button" className="link text-sm" onClick={() => startTransition(() => createProductTranslation(id))}>Criar versão {v.lang === "pt" ? "EN" : "PT"}</button>
        ))}
      </div>
    </form>
  );
}
