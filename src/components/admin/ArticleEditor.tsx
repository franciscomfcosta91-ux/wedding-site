"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";
import type { RichNode } from "@/lib/content/rich-text";
import { invalidLinks, publishChecklist, type ArticleInput } from "@/lib/admin/article-schema";
import { categoryKeys, toolKeys } from "@/i18n/routes";
import { getDictionary } from "@/i18n";
import {
  changePublication,
  createTranslation,
  duplicateArticle,
  markReviewed,
  publishGroup,
  saveArticle,
  type SaveResult,
} from "@/app/admin/(panel)/articles/actions";
import { RichTextEditor, type AffiliateOption, type MediaOption } from "./editor/RichTextEditor";
import { StatusBadge, formatDateTime } from "./ui";

const pt = getDictionary("pt");
const AUTOSAVE_MS = 30_000;

export interface EditorData {
  article: ArticleInput & { status: string; publishedAt: string | null; translationGroupId: string; lastReviewedAt: string | null };
  publicUrl: string | null;
  sibling: { id: string; lang: string; status: string; title: string } | null;
  authors: Array<{ id: string; name: string }>;
  tags: Array<{ id: string; name: string }>;
  media: MediaOption[];
  affiliates: AffiliateOption[];
  products: Array<{ slug: string; title: string }>;
  otherArticles: Array<{ id: string; title: string }>;
}

function Counter({ value, ideal }: { value: string | null; ideal: [number, number] }) {
  const n = value?.length ?? 0;
  const ok = n >= ideal[0] && n <= ideal[1];
  return <span className={`text-xs ${ok ? "text-muted" : "text-[#a3362a]"}`}>{n} caracteres (ideal {ideal[0]}–{ideal[1]})</span>;
}

function TextInput({ id, label, value, onChange, error, hint, maxLength }: { id: string; label: string; value: string; onChange: (v: string) => void; error?: string; hint?: React.ReactNode; maxLength?: number }) {
  return (
    <div>
      <label htmlFor={id} className="field-label">{label}</label>
      <input id={id} className="field-input" value={value} maxLength={maxLength} aria-invalid={error ? true : undefined} onChange={(e) => onChange(e.target.value)} />
      {hint && <div className="mt-1">{hint}</div>}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

function slugify(text: string) {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 120);
}

export function ArticleEditor({ data }: { data: EditorData }) {
  const [a, setA] = useState(data.article);
  const [status, setStatus] = useState({ status: data.article.status, publishedAt: data.article.publishedAt });
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [meaningful, setMeaningful] = useState(false);
  const [scheduleAt, setScheduleAt] = useState("");
  const [pending, startTransition] = useTransition();
  const latest = useRef(a);
  useEffect(() => {
    latest.current = a;
  }, [a]);

  const update = useCallback(<K extends keyof ArticleInput>(key: K, value: ArticleInput[K]) => {
    setA((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
  }, []);

  const handleResult = useCallback((r: SaveResult, okText: string) => {
    if (r.ok) {
      setA((prev) => ({ ...prev, expectedUpdatedAt: r.updatedAt }));
      setStatus({ status: r.status, publishedAt: r.publishedAt });
      setFieldErrors({});
      setMessage({ kind: "ok", text: okText });
      return true;
    }
    setFieldErrors(r.fieldErrors ?? {});
    setMessage({ kind: "error", text: r.error });
    return false;
  }, []);

  const save = useCallback(
    async (revision: boolean) => {
      const snapshot = latest.current;
      const r = await saveArticle(snapshot, { revision });
      // Keep edits typed while the save was in flight marked as dirty.
      if (handleResult(r, revision ? "Guardado." : `Guardado automaticamente às ${new Date().toLocaleTimeString("pt-PT")}.`)) {
        setDirty(latest.current !== snapshot);
      }
      return r.ok;
    },
    [handleResult],
  );

  // Autosave (without creating a revision).
  useEffect(() => {
    if (!dirty) return;
    const t = setTimeout(() => startTransition(() => void save(false)), AUTOSAVE_MS);
    return () => clearTimeout(t);
  }, [dirty, a, save]);

  // Warn before leaving with unsaved changes; Ctrl/Cmd+S saves.
  useEffect(() => {
    const beforeUnload = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    const keydown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        startTransition(() => void save(true));
      }
    };
    window.addEventListener("beforeunload", beforeUnload);
    window.addEventListener("keydown", keydown);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      window.removeEventListener("keydown", keydown);
    };
  }, [dirty, save]);

  const publication = (action: Parameters<typeof changePublication>[1], okText: string) =>
    startTransition(async () => {
      if (dirty && !(await save(true))) return;
      handleResult(await changePublication(a.id, action), okText);
    });

  const checklist = publishChecklist(a);
  const badLinks = invalidLinks(a.content);
  const toggle = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
      <div className="min-w-0 space-y-5">
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <StatusBadge status={status.status} />
          <span className="uppercase">{a.lang}</span>
          {status.publishedAt && <span className="text-muted">{status.status === "scheduled" ? "Agendado para" : "Publicado"} {formatDateTime(status.publishedAt)}</span>}
          <span aria-live="polite" className={message?.kind === "error" ? "text-[#a3362a]" : "text-muted"}>
            {pending ? "A guardar…" : message?.text ?? (dirty ? "Alterações por guardar" : "")}
          </span>
        </div>

        <TextInput id="title" label="Título" value={a.title} onChange={(v) => update("title", v)} error={fieldErrors.title} maxLength={200} />
        <div className="grid gap-4 md:grid-cols-[1fr_auto]">
          <TextInput
            id="slug"
            label="Slug (URL)"
            value={a.slug}
            onChange={(v) => update("slug", v.toLowerCase())}
            error={fieldErrors.slug}
            maxLength={120}
            hint={
              <span className="text-xs text-muted">
                {status.status === "published" ? "Alterar o slug de um artigo publicado cria um redirecionamento permanente automático." : "Use palavras-chave curtas, sem acentos."}
              </span>
            }
          />
          <button type="button" className="btn btn-secondary self-start md:mt-6" onClick={() => update("slug", slugify(a.title))}>Gerar do título</button>
        </div>
        <TextInput id="subtitle" label="Subtítulo" value={a.subtitle ?? ""} onChange={(v) => update("subtitle", v)} maxLength={300} />
        <div>
          <label htmlFor="excerpt" className="field-label">Resumo</label>
          <textarea id="excerpt" className="field-input min-h-20" maxLength={500} value={a.excerpt} onChange={(e) => update("excerpt", e.target.value)} />
          <Counter value={a.excerpt} ideal={[50, 300]} />
        </div>

        <div>
          <p className="field-label">Conteúdo</p>
          <RichTextEditor
            initial={data.article.content}
            onChange={(doc: RichNode) => update("content", doc)}
            media={data.media}
            affiliates={data.affiliates}
            products={data.products}
          />
          {badLinks.length > 0 && <p className="field-error">Links inválidos que não serão mostrados: {badLinks.join(", ")}</p>}
          {fieldErrors.content && <p className="field-error">{fieldErrors.content}</p>}
        </div>

        <section className="border border-border bg-white p-4">
          <div className="flex items-center justify-between">
            <h2 className="font-sans text-sm font-semibold">Fontes</h2>
            <button type="button" className="inline-flex items-center gap-1 text-sm text-olive-text" onClick={() => update("sources", [...a.sources, { title: "", url: "", publisher: "" }])}><Plus className="size-4" aria-hidden /> Adicionar fonte</button>
          </div>
          <p className="text-xs text-muted">Apenas fontes reais e verificadas. Nunca inventar citações.</p>
          <ul className="mt-3 space-y-3">
            {a.sources.map((s, i) => (
              <li key={i} className="grid gap-2 border-b border-border pb-3 md:grid-cols-[2fr_2fr_1fr_auto]">
                <input aria-label={`Título da fonte ${i + 1}`} placeholder="Título" className="field-input" value={s.title} onChange={(e) => update("sources", a.sources.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} />
                <input aria-label={`URL da fonte ${i + 1}`} placeholder="https://" className="field-input" value={s.url ?? ""} onChange={(e) => update("sources", a.sources.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))} />
                <input aria-label={`Entidade da fonte ${i + 1}`} placeholder="Entidade" className="field-input" value={s.publisher ?? ""} onChange={(e) => update("sources", a.sources.map((x, j) => (j === i ? { ...x, publisher: e.target.value } : x)))} />
                <input aria-label={`Data de publicação da fonte ${i + 1}`} type="date" className="field-input" value={s.publishedAt ?? ""} onChange={(e) => update("sources", a.sources.map((x, j) => (j === i ? { ...x, publishedAt: e.target.value } : x)))} />
                <input aria-label={`Data de consulta da fonte ${i + 1}`} type="date" className="field-input" value={s.accessedAt ?? ""} onChange={(e) => update("sources", a.sources.map((x, j) => (j === i ? { ...x, accessedAt: e.target.value } : x)))} />
                <input aria-label={`Nota editorial da fonte ${i + 1}`} placeholder="Nota (opcional)" className="field-input md:col-span-2" value={s.notes ?? ""} onChange={(e) => update("sources", a.sources.map((x, j) => (j === i ? { ...x, notes: e.target.value } : x)))} />
                <button type="button" aria-label={`Remover fonte ${i + 1}`} className="p-2 text-muted" onClick={() => update("sources", a.sources.filter((_, j) => j !== i))}><Trash2 className="size-4" /></button>
              </li>
            ))}
          </ul>
          {fieldErrors.sources && <p className="field-error">{fieldErrors.sources}</p>}
        </section>

        <section className="border border-border bg-white p-4">
          <div className="flex items-center justify-between">
            <h2 className="font-sans text-sm font-semibold">Perguntas frequentes (dados estruturados)</h2>
            <button type="button" className="inline-flex items-center gap-1 text-sm text-olive-text" onClick={() => update("faqs", [...a.faqs, { question: "", answer: "" }])}><Plus className="size-4" aria-hidden /> Adicionar</button>
          </div>
          <ul className="mt-3 space-y-3">
            {a.faqs.map((f, i) => (
              <li key={i} className="grid gap-2">
                <div className="flex gap-2">
                  <input aria-label={`Pergunta ${i + 1}`} placeholder="Pergunta" className="field-input" value={f.question} onChange={(e) => update("faqs", a.faqs.map((x, j) => (j === i ? { ...x, question: e.target.value } : x)))} />
                  <button type="button" aria-label={`Remover pergunta ${i + 1}`} className="p-2 text-muted" onClick={() => update("faqs", a.faqs.filter((_, j) => j !== i))}><Trash2 className="size-4" /></button>
                </div>
                <textarea aria-label={`Resposta ${i + 1}`} placeholder="Resposta" className="field-input min-h-16" value={f.answer} onChange={(e) => update("faqs", a.faqs.map((x, j) => (j === i ? { ...x, answer: e.target.value } : x)))} />
              </li>
            ))}
          </ul>
          {fieldErrors.faqs && <p className="field-error">{fieldErrors.faqs}</p>}
        </section>

        <section className="space-y-4 border border-border bg-white p-4">
          <h2 className="font-sans text-sm font-semibold">SEO e partilha</h2>
          <TextInput id="seoTitle" label="Título SEO" value={a.seoTitle ?? ""} onChange={(v) => update("seoTitle", v)} maxLength={70} hint={<Counter value={a.seoTitle || a.title} ideal={[30, 60]} />} />
          <div>
            <label htmlFor="metaDescription" className="field-label">Meta description</label>
            <textarea id="metaDescription" className="field-input min-h-16" maxLength={170} value={a.metaDescription ?? ""} onChange={(e) => update("metaDescription", e.target.value)} />
            <Counter value={a.metaDescription} ideal={[70, 160]} />
          </div>
          <TextInput id="ogTitle" label="Título Open Graph (opcional)" value={a.ogTitle ?? ""} onChange={(v) => update("ogTitle", v)} maxLength={100} />
          <TextInput id="ogDescription" label="Descrição Open Graph (opcional)" value={a.ogDescription ?? ""} onChange={(v) => update("ogDescription", v)} maxLength={200} />
          <div>
            <label htmlFor="ogImage" className="field-label">Imagem Open Graph (opcional)</label>
            <select id="ogImage" className="field-input" value={a.ogImageId ?? ""} onChange={(e) => update("ogImageId", e.target.value || null)}>
              <option value="">Usar a imagem de destaque</option>
              {data.media.map((m) => <option key={m.id} value={m.id}>{m.alt || m.id}</option>)}
            </select>
          </div>
          <TextInput id="canonical" label="Canonical personalizado (apenas se necessário)" value={a.canonicalUrl ?? ""} onChange={(v) => update("canonicalUrl", v)} error={fieldErrors.canonicalUrl} />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={a.noindex} onChange={(e) => update("noindex", e.target.checked)} /> Não indexar (noindex)</label>
        </section>
      </div>

      <aside className="space-y-4 xl:sticky xl:top-4 xl:self-start">
        <section className="space-y-3 border border-border bg-white p-4">
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary" disabled={pending} onClick={() => startTransition(() => void save(true))}>Guardar</button>
            <a className="btn btn-secondary" href={`/admin/articles/${a.id}/preview`} target="_blank" rel="noopener" onClick={() => dirty && startTransition(() => void save(false))}>Pré-visualizar</a>
          </div>
          <ul className="space-y-1 text-xs">
            {checklist.map((c) => (
              <li key={c.key} className={c.ok ? "text-muted" : c.blocking ? "text-[#a3362a]" : "text-charcoal"}>{c.ok ? "✓" : c.blocking ? "✕" : "!"} {c.label}</li>
            ))}
          </ul>
          {status.status === "published" && (
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={meaningful} onChange={(e) => setMeaningful(e.target.checked)} /> Atualização relevante (mostra “Atualizado em”)</label>
          )}
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary" disabled={pending} onClick={() => publication({ type: "publish", meaningfulUpdate: meaningful }, "Publicado.")}>
              {status.status === "published" ? "Atualizar publicação" : "Publicar"}
            </button>
            {(status.status === "published" || status.status === "scheduled") && (
              <button type="button" className="btn btn-secondary" disabled={pending} onClick={() => publication({ type: "unpublish" }, "Despublicado (rascunho).")}>Despublicar</button>
            )}
          </div>
          <div className="flex gap-2">
            <label className="sr-only" htmlFor="scheduleAt">Data e hora de publicação</label>
            <input id="scheduleAt" type="datetime-local" className="field-input" value={scheduleAt} onChange={(e) => setScheduleAt(e.target.value)} />
            <button type="button" className="btn btn-secondary" disabled={pending || !scheduleAt} onClick={() => publication({ type: "schedule", at: new Date(scheduleAt).toISOString() }, "Agendado.")}>Agendar</button>
          </div>
          {status.status !== "archived" && (
            <button type="button" className="text-sm text-muted underline" disabled={pending} onClick={() => confirm("Arquivar este artigo? Deixa de estar visível no site.") && publication({ type: "archive" }, "Arquivado.")}>Arquivar</button>
          )}
          {data.publicUrl && status.status === "published" && <a className="link block text-sm" href={data.publicUrl} target="_blank" rel="noopener">Ver no site</a>}
        </section>

        <section className="space-y-3 border border-border bg-white p-4 text-sm">
          <h2 className="font-sans font-semibold">Tradução</h2>
          {data.sibling ? (
            <>
              <p>
                <Link className="link" href={`/admin/articles/${data.sibling.id}`}>{data.sibling.title}</Link> <span className="uppercase">({data.sibling.lang})</span> <StatusBadge status={data.sibling.status} />
              </p>
              <button type="button" className="btn btn-secondary" disabled={pending} onClick={() => startTransition(async () => {
                if (dirty && !(await save(true))) return;
                const r = await publishGroup(a.translationGroupId);
                setMessage({ kind: "ok", text: r.message });
              })}>Publicar ambas as versões</button>
            </>
          ) : (
            <>
              <p className="text-muted">Ainda não existe versão {a.lang === "pt" ? "inglesa" : "portuguesa"}.</p>
              <button type="button" className="btn btn-secondary" onClick={() => startTransition(() => createTranslation(a.id))}>Criar versão {a.lang === "pt" ? "EN" : "PT"}</button>
              <p className="text-xs text-muted">Cria um rascunho independente para adaptação editorial (não é traduzido automaticamente).</p>
            </>
          )}
        </section>

        <section className="space-y-3 border border-border bg-white p-4 text-sm">
          <div>
            <label htmlFor="category" className="field-label">Categoria</label>
            <select id="category" className="field-input" value={a.category} onChange={(e) => update("category", e.target.value as ArticleInput["category"])}>
              {categoryKeys.map((k) => <option key={k} value={k}>{pt.nav[k]}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="author" className="field-label">Autor</label>
            <select id="author" className="field-input" value={a.authorId ?? ""} onChange={(e) => update("authorId", e.target.value || null)}>
              <option value="">—</option>
              {data.authors.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="featured" className="field-label">Imagem de destaque</label>
            <select id="featured" className="field-input" value={a.featuredImageId ?? ""} onChange={(e) => update("featuredImageId", e.target.value || null)}>
              <option value="">—</option>
              {data.media.map((m) => <option key={m.id} value={m.id}>{m.alt || m.id}</option>)}
            </select>
            {a.featuredImageId && (() => {
              const m = data.media.find((x) => x.id === a.featuredImageId);
              // eslint-disable-next-line @next/next/no-img-element -- admin thumbnail
              return m ? <img src={m.url} alt="" className="mt-2 aspect-[3/2] w-full object-cover" /> : null;
            })()}
          </div>
          <label className="flex items-center gap-2"><input type="checkbox" checked={a.isFeatured} onChange={(e) => update("isFeatured", e.target.checked)} /> Artigo em destaque</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={a.adsDisabled} onChange={(e) => update("adsDisabled", e.target.checked)} /> Sem publicidade neste artigo</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={a.needsReview} onChange={(e) => update("needsReview", e.target.checked)} /> Precisa de revisão</label>
          <p className="text-xs text-muted">Última revisão editorial: {formatDateTime(data.article.lastReviewedAt)}</p>
          <button type="button" className="text-sm underline" onClick={() => startTransition(async () => {
            const r = await markReviewed(a.id);
            if (handleResult(r, "Marcado como revisto.")) setA((p) => ({ ...p, needsReview: false }));
          })}>Marcar como revisto hoje</button>
        </section>

        <details className="border border-border bg-white p-4 text-sm" open={data.tags.length > 0}>
          <summary className="cursor-pointer font-semibold">Etiquetas ({a.tagIds.length})</summary>
          <div className="mt-2 max-h-48 space-y-1 overflow-y-auto">
            {data.tags.length === 0 && <p className="text-muted">Sem etiquetas neste idioma.</p>}
            {data.tags.map((t) => (
              <label key={t.id} className="flex items-center gap-2"><input type="checkbox" checked={a.tagIds.includes(t.id)} onChange={() => update("tagIds", toggle(a.tagIds, t.id))} /> {t.name}</label>
            ))}
          </div>
        </details>

        <details className="border border-border bg-white p-4 text-sm">
          <summary className="cursor-pointer font-semibold">Ferramentas relacionadas ({a.relatedToolKeys.length})</summary>
          <div className="mt-2 space-y-1">
            {toolKeys.map((k) => (
              <label key={k} className="flex items-center gap-2"><input type="checkbox" checked={a.relatedToolKeys.includes(k)} onChange={() => update("relatedToolKeys", toggle(a.relatedToolKeys, k))} /> {k}</label>
            ))}
          </div>
        </details>

        <details className="border border-border bg-white p-4 text-sm">
          <summary className="cursor-pointer font-semibold">Artigos relacionados ({a.relatedArticleIds.length})</summary>
          <div className="mt-2 max-h-56 space-y-1 overflow-y-auto">
            {data.otherArticles.map((o) => (
              <label key={o.id} className="flex items-center gap-2"><input type="checkbox" checked={a.relatedArticleIds.includes(o.id)} onChange={() => update("relatedArticleIds", toggle(a.relatedArticleIds, o.id))} /> {o.title}</label>
            ))}
          </div>
        </details>

        <details className="border border-border bg-white p-4 text-sm">
          <summary className="cursor-pointer font-semibold">Links de afiliados usados ({a.affiliateLinkIds.length})</summary>
          <p className="mt-1 text-xs text-muted">Registo para revisão periódica dos links. Os blocos de afiliado no texto também ativam o aviso de divulgação.</p>
          <div className="mt-2 max-h-56 space-y-1 overflow-y-auto">
            {data.affiliates.map((o) => (
              <label key={o.id} className="flex items-center gap-2"><input type="checkbox" checked={a.affiliateLinkIds.includes(o.id)} onChange={() => update("affiliateLinkIds", toggle(a.affiliateLinkIds, o.id))} /> {o.label}</label>
            ))}
          </div>
        </details>

        <section className="flex flex-wrap gap-3 text-sm">
          <Link className="link" href={`/admin/articles/${a.id}/revisions`}>Histórico de revisões</Link>
          <button type="button" className="link" onClick={() => startTransition(() => duplicateArticle(a.id))}>Duplicar como rascunho</button>
        </section>
      </aside>
    </div>
  );
}
