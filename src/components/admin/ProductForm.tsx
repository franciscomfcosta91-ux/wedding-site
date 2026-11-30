"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import type { RichNode } from "@/lib/content/rich-text";
import { productCategories } from "@/lib/content/product-categories";
import { toolKeys } from "@/i18n/routes";
import { getDictionary } from "@/i18n";
import { createProductTranslation, saveProduct } from "@/app/admin/(panel)/products/actions";
import { RichTextEditor, type MediaOption } from "./editor/RichTextEditor";

const pt = getDictionary("pt");
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any> | null;
type Option = { id: string; title: string; lang: string };

const toLines = (v: unknown) => (Array.isArray(v) ? (v as string[]).join("\n") : "");
const fromLines = (v: string) => v.split("\n").map((l) => l.trim()).filter(Boolean);

export function ProductForm({
  id, product, media, sibling, articles, products, selected,
}: {
  id: string | null;
  product: Row;
  media: MediaOption[];
  sibling: { id: string; lang: string } | null;
  articles: Option[];
  products: Option[];
  selected: { previewImageIds: string[]; relatedArticleIds: string[]; relatedProductIds: string[] };
}) {
  const router = useRouter();
  const [v, setV] = useState({
    lang: (product?.lang as "pt" | "en") ?? "pt",
    slug: (product?.slug as string) ?? "",
    title: (product?.title as string) ?? "",
    excerpt: (product?.excerpt as string) ?? "",
    description: (product?.description as RichNode) ?? { type: "doc", content: [] },
    category: (product?.category as string) ?? "",
    price: product?.suggested_price != null ? String(product.suggested_price) : "",
    currency: (product?.currency as string) ?? "",
    checkoutUrl: (product?.checkout_url as string) ?? "",
    checkoutProvider: (product?.checkout_provider as string) ?? "gumroad",
    fileFormat: (product?.file_format as string) ?? "",
    features: toLines(product?.features),
    includedFiles: toLines(product?.included_files),
    benefits: toLines(product?.benefits),
    compatibility: (product?.compatibility as string) ?? "",
    instructions: (product?.instructions as string) ?? "",
    faqs: (product?.faqs as Array<{ question: string; answer: string }>) ?? [],
    supportedLanguages: (product?.supported_languages as Array<"pt" | "en">) ?? [],
    displayOrder: String(product?.display_order ?? 0),
    relatedToolKeys: (product?.related_tool_keys as string[]) ?? [],
    coverImageId: (product?.cover_image_id as string) ?? "",
    previewImageIds: selected.previewImageIds,
    relatedArticleIds: selected.relatedArticleIds,
    relatedProductIds: selected.relatedProductIds,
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
  const toggle = (k: "previewImageIds" | "relatedArticleIds" | "relatedProductIds" | "relatedToolKeys" | "supportedLanguages", item: string) =>
    set(k, ((v[k] as string[]).includes(item) ? (v[k] as string[]).filter((x) => x !== item) : [...(v[k] as string[]), item]) as never);

  const input = (k: "slug" | "title" | "checkoutUrl" | "fileFormat" | "seoTitle" | "price" | "displayOrder", label: string, hint?: string, type = "text") => (
    <div>
      <label className="field-label" htmlFor={k}>{label}</label>
      <input id={k} type={type} className="field-input" value={v[k]} onChange={(e) => set(k, e.target.value)} />
      {hint && <p className="field-hint">{hint}</p>}
    </div>
  );
  const area = (k: "features" | "includedFiles" | "benefits" | "compatibility" | "instructions" | "excerpt" | "metaDescription", label: string, hint?: string) => (
    <div className="sm:col-span-2">
      <label className="field-label" htmlFor={k}>{label}</label>
      <textarea id={k} className="field-input min-h-24" value={v[k]} onChange={(e) => set(k, e.target.value)} />
      {hint && <p className="field-hint">{hint}</p>}
    </div>
  );

  const submit = () =>
    startTransition(async () => {
      const r = await saveProduct(id, {
        ...v,
        category: v.category || null,
        suggestedPrice: v.price === "" ? null : Number(v.price.replace(",", ".")),
        currency: v.currency || null,
        features: fromLines(v.features),
        includedFiles: fromLines(v.includedFiles),
        benefits: fromLines(v.benefits),
        displayOrder: Number(v.displayOrder) || 0,
        coverImageId: v.coverImageId || null,
        faqs: v.faqs.filter((f) => f.question.trim() && f.answer.trim()),
      });
      if (!r.ok) return setError(r.error);
      setError(null);
      setSaved(true);
      if (!id) router.replace(`/admin/products/${r.id}`);
      else router.refresh();
    });

  return (
    <form className="max-w-5xl space-y-5" onSubmit={(e) => { e.preventDefault(); submit(); }}>
      <div className="grid gap-4 border border-border bg-white p-5 sm:grid-cols-2">
        {input("title", "Título")}
        {input("slug", "Slug", "Letras minúsculas, números e hífenes.")}
        <div>
          <label className="field-label" htmlFor="lang">Idioma desta versão</label>
          <select id="lang" className="field-input" value={v.lang} disabled={Boolean(id)} onChange={(e) => set("lang", e.target.value as "pt" | "en")}>
            <option value="pt">PT</option>
            <option value="en">EN</option>
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="status">Estado</label>
          <select id="status" className="field-input" value={v.status} onChange={(e) => set("status", e.target.value)}>
            <option value="draft">Rascunho</option>
            <option value="published">Publicado (só se estiver realmente à venda)</option>
            <option value="archived">Arquivado</option>
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="category">Categoria</label>
          <select id="category" className="field-input" value={v.category} onChange={(e) => set("category", e.target.value)}>
            <option value="">—</option>
            {productCategories.map((c) => <option key={c} value={c}>{pt.shop.categories[c]}</option>)}
          </select>
        </div>
        {input("fileFormat", "Formato (ex.: Google Sheets + Excel)")}
        {input("price", "Preço (igual ao do checkout)", "Deixe vazio se ainda não definido. Nunca mostre descontos ou preços fictícios.", "number")}
        <div>
          <label className="field-label" htmlFor="currency">Moeda</label>
          <select id="currency" className="field-input" value={v.currency} onChange={(e) => set("currency", e.target.value)}>
            <option value="">—</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
            <option value="USD">USD</option>
          </select>
        </div>
        <div className="sm:col-span-2">{input("checkoutUrl", "Link de compra externo (https)", "Ex.: https://<criador>.gumroad.com/l/<produto>. Obrigatório para publicar.")}</div>
        <div>
          <label className="field-label" htmlFor="provider">Fornecedor de checkout</label>
          <select id="provider" className="field-input" value={v.checkoutProvider} onChange={(e) => set("checkoutProvider", e.target.value)}>
            <option value="gumroad">Gumroad</option>
          </select>
        </div>
        {input("displayOrder", "Ordem de apresentação", "Menor aparece primeiro.", "number")}
        <div>
          <p className="field-label">Idiomas do ficheiro</p>
          {(["pt", "en"] as const).map((l) => (
            <label key={l} className="mr-4 inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={v.supportedLanguages.includes(l)} onChange={() => toggle("supportedLanguages", l)} /> {l.toUpperCase()}</label>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={v.isFeatured} onChange={(e) => set("isFeatured", e.target.checked)} /> Produto em destaque</label>
        {area("excerpt", "Resumo")}
        {area("features", "Funcionalidades (uma por linha)")}
        {area("includedFiles", "Ficheiros incluídos (um por linha)")}
        {area("benefits", "Benefícios (um por linha)", "Descreva benefícios concretos, sem promessas exageradas.")}
        {area("compatibility", "Requisitos e compatibilidade")}
        {area("instructions", "Instruções de utilização")}
      </div>

      <section className="border border-border bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-sans text-sm font-semibold">Perguntas frequentes</h2>
          <button type="button" className="inline-flex items-center gap-1 text-sm text-olive-text" onClick={() => set("faqs", [...v.faqs, { question: "", answer: "" }])}><Plus aria-hidden className="size-4" /> Adicionar</button>
        </div>
        <ul className="mt-3 space-y-3">
          {v.faqs.map((f, i) => (
            <li key={i} className="grid gap-2">
              <div className="flex gap-2">
                <input aria-label={`Pergunta ${i + 1}`} className="field-input" placeholder="Pergunta" value={f.question} onChange={(e) => set("faqs", v.faqs.map((x, j) => (j === i ? { ...x, question: e.target.value } : x)))} />
                <button type="button" aria-label={`Remover pergunta ${i + 1}`} className="p-2 text-muted" onClick={() => set("faqs", v.faqs.filter((_, j) => j !== i))}><Trash2 className="size-4" /></button>
              </div>
              <textarea aria-label={`Resposta ${i + 1}`} className="field-input min-h-16" placeholder="Resposta" value={f.answer} onChange={(e) => set("faqs", v.faqs.map((x, j) => (j === i ? { ...x, answer: e.target.value } : x)))} />
            </li>
          ))}
        </ul>
      </section>

      <div>
        <p className="field-label">Descrição</p>
        <RichTextEditor initial={v.description} onChange={(doc) => set("description", doc)} media={media} affiliates={[]} products={[]} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="border border-border bg-white p-5 text-sm">
          <label className="field-label" htmlFor="cover">Imagem de capa</label>
          <select id="cover" className="field-input" value={v.coverImageId} onChange={(e) => set("coverImageId", e.target.value)}>
            <option value="">—</option>
            {media.map((m) => <option key={m.id} value={m.id}>{m.alt}</option>)}
          </select>
          <p className="field-label mt-4">Imagens de pré-visualização (pela ordem de seleção)</p>
          <div className="max-h-48 space-y-1 overflow-y-auto">
            {media.map((m) => <label key={m.id} className="flex items-center gap-2"><input type="checkbox" checked={v.previewImageIds.includes(m.id)} onChange={() => toggle("previewImageIds", m.id)} /> {m.alt}</label>)}
          </div>
        </section>
        <section className="border border-border bg-white p-5 text-sm">
          <p className="field-label">Ferramentas relacionadas (recomendação contextual)</p>
          {toolKeys.map((k) => <label key={k} className="mr-4 inline-flex items-center gap-2"><input type="checkbox" checked={v.relatedToolKeys.includes(k)} onChange={() => toggle("relatedToolKeys", k)} /> {k}</label>)}
          <p className="field-label mt-4">Artigos relacionados</p>
          <div className="max-h-40 space-y-1 overflow-y-auto">
            {articles.filter((a) => a.lang === v.lang).map((a) => <label key={a.id} className="flex items-center gap-2"><input type="checkbox" checked={v.relatedArticleIds.includes(a.id)} onChange={() => toggle("relatedArticleIds", a.id)} /> {a.title}</label>)}
          </div>
          <p className="field-label mt-4">Produtos relacionados</p>
          <div className="max-h-40 space-y-1 overflow-y-auto">
            {products.filter((p) => p.lang === v.lang).map((p) => <label key={p.id} className="flex items-center gap-2"><input type="checkbox" checked={v.relatedProductIds.includes(p.id)} onChange={() => toggle("relatedProductIds", p.id)} /> {p.title}</label>)}
          </div>
        </section>
      </div>

      <div className="grid gap-4 border border-border bg-white p-5 sm:grid-cols-2">
        {input("seoTitle", "Título SEO")}
        {area("metaDescription", "Meta description")}
      </div>

      {error && <p role="alert" className="field-error">{error}</p>}
      <div className="sticky bottom-0 flex flex-wrap items-center gap-3 border-t border-border bg-[#f4f2ee] py-3">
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
