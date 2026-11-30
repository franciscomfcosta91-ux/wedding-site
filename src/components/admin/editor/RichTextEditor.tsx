"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import { NodeSelection } from "@tiptap/pm/state";
import {
  Bold, Heading2, Heading3, Image as ImageIcon, Info, Italic, Link2, List, ListOrdered, Minus, Package,
  Quote, Redo2, ShoppingCart, Table as TableIcon, Undo2, Wrench, HelpCircle, BookMarked, Pencil,
} from "lucide-react";
import { getAffiliateProvider, siteConfig } from "@/config/site";
import { toolKeys } from "@/i18n/routes";
import type { RichNode } from "@/lib/content/rich-text";
import { editorExtensions } from "./extensions";

export interface MediaOption {
  id: string;
  url: string;
  alt: string;
  caption: string | null;
  credit: string | null;
  width: number;
  height: number;
}

export interface AffiliateOption {
  id: string;
  label: string;
  provider: string;
  url: string;
  itemName: string;
  note: string;
}

type Field = { name: string; label: string; type?: "text" | "url" | "select" | "textarea" | "checkbox"; options?: Array<{ value: string; label: string }>; required?: boolean };

interface DialogState {
  title: string;
  fields: Field[];
  values: Record<string, string>;
  onSubmit: (values: Record<string, string>) => void;
}

function FormDialog({ state, onClose }: { state: DialogState | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (state) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset form when a new dialog opens
      setValues(state.values);
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) dialog.close();
  }, [state]);

  return (
    <dialog ref={ref} onClose={onClose} className="m-auto w-[min(32rem,calc(100vw-2rem))] border border-border bg-white p-0 backdrop:bg-black/30">
      {state && (
        <form
          method="dialog"
          className="space-y-4 p-6"
          onSubmit={(e) => {
            e.preventDefault();
            state.onSubmit(values);
            onClose();
          }}
        >
          <h2 className="text-2xl">{state.title}</h2>
          {state.fields.map((f) => (
            <div key={f.name}>
              {f.type === "checkbox" ? (
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={values[f.name] === "true"} onChange={(e) => setValues((v) => ({ ...v, [f.name]: String(e.target.checked) }))} />
                  {f.label}
                </label>
              ) : (
                <>
                  <label className="field-label" htmlFor={`dlg-${f.name}`}>{f.label}</label>
                  {f.type === "select" ? (
                    <select id={`dlg-${f.name}`} className="field-input" value={values[f.name] ?? ""} required={f.required} onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))}>
                      <option value="">—</option>
                      {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  ) : f.type === "textarea" ? (
                    <textarea id={`dlg-${f.name}`} className="field-input min-h-24" value={values[f.name] ?? ""} required={f.required} onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))} />
                  ) : (
                    <input id={`dlg-${f.name}`} type={f.type === "url" ? "url" : "text"} className="field-input" value={values[f.name] ?? ""} required={f.required} onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))} />
                  )}
                </>
              )}
            </div>
          ))}
          <div className="flex justify-end gap-2">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn btn-primary">Aplicar</button>
          </div>
        </form>
      )}
    </dialog>
  );
}

function ToolbarButton({ label, onClick, active, children }: { label: string; onClick: () => void; active?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`grid size-9 place-items-center ${active ? "bg-charcoal text-ivory" : "hover:bg-ivory"}`}
    >
      {children}
    </button>
  );
}

const providerOptions = siteConfig.affiliates.providers.map((p) => ({ value: p.id, label: p.label }));

export function RichTextEditor({
  initial,
  onChange,
  media,
  affiliates,
  products,
}: {
  initial: RichNode;
  onChange: (doc: RichNode) => void;
  media: MediaOption[];
  affiliates: AffiliateOption[];
  products: Array<{ slug: string; title: string }>;
}) {
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const editor = useEditor({
    extensions: editorExtensions("Comece a escrever…"),
    content: initial,
    immediatelyRender: false,
    editorProps: { attributes: { class: "prose-editorial editor-surface min-h-[28rem] p-6 outline-none", "aria-label": "Conteúdo do artigo" } },
    onUpdate: ({ editor }) => onChangeRef.current(editor.getJSON() as RichNode),
  });

  const state = useEditorState({
    editor,
    selector: ({ editor: e }) =>
      e
        ? {
            bold: e.isActive("bold"),
            italic: e.isActive("italic"),
            h2: e.isActive("heading", { level: 2 }),
            h3: e.isActive("heading", { level: 3 }),
            bullet: e.isActive("bulletList"),
            ordered: e.isActive("orderedList"),
            quote: e.isActive("blockquote"),
            link: e.isActive("link"),
            table: e.isActive("table"),
            selectedAtom: e.state.selection instanceof NodeSelection ? e.state.selection.node.type.name : null,
            inFaqItem: e.isActive("faqItem"),
          }
        : null,
  });

  if (!editor) return <div className="min-h-[28rem] border border-border bg-white" aria-busy="true" />;

  const open = (d: DialogState) => setDialog(d);

  const linkDialog = (ed: Editor) => {
    const attrs = ed.getAttributes("link");
    open({
      title: "Link",
      fields: [
        { name: "href", label: "URL (https://… ou /pt/…)", required: true },
        { name: "sponsored", label: "Link de afiliado (rel=\"sponsored\")", type: "checkbox" },
      ],
      values: { href: attrs.href ?? "", sponsored: String(attrs.rel === "sponsored") },
      onSubmit: (v) => {
        const href = v.href.trim();
        if (!href) return ed.chain().focus().extendMarkRange("link").unsetLink().run();
        ed.chain().focus().extendMarkRange("link").setLink({ href, rel: v.sponsored === "true" ? "sponsored" : null } as never).run();
      },
    });
  };

  const insertAffiliate = (existing?: Record<string, string>) =>
    open({
      title: "Bloco de afiliado",
      fields: [
        ...(affiliates.length ? [{ name: "libraryId", label: "Da biblioteca (opcional)", type: "select" as const, options: affiliates.map((a) => ({ value: a.id, label: a.label })) }] : []),
        { name: "provider", label: "Fornecedor", type: "select", options: providerOptions },
        { name: "url", label: "URL de afiliado oficial (https://)", type: "url" },
        { name: "itemName", label: "Nome do produto ou hotel" },
        { name: "note", label: "Nota editorial (porque recomendamos)", type: "textarea" },
      ],
      values: existing ?? { provider: "amazon" },
      onSubmit: (v) => {
        const lib = affiliates.find((a) => a.id === v.libraryId);
        const attrs = lib
          ? { provider: lib.provider, url: lib.url, itemName: v.itemName || lib.itemName, note: v.note || lib.note }
          : { provider: v.provider, url: v.url, itemName: v.itemName, note: v.note };
        const provider = getAffiliateProvider(attrs.provider);
        try {
          const host = new URL(attrs.url).hostname;
          if (new URL(attrs.url).protocol !== "https:" || (provider && !provider.allowedHosts.includes(host))) {
            alert(`O URL não pertence a ${provider?.label ?? "este fornecedor"} ou não usa https. O bloco não seria mostrado.`);
            return;
          }
        } catch {
          alert("URL inválido.");
          return;
        }
        if (existing) editor.chain().focus().updateAttributes("affiliateBlock", attrs).run();
        else editor.chain().focus().insertContent({ type: "affiliateBlock", attrs }).run();
      },
    });

  const insertImage = () =>
    open({
      title: "Inserir imagem da biblioteca",
      fields: [{ name: "mediaId", label: "Imagem", type: "select", required: true, options: media.map((m) => ({ value: m.id, label: m.alt || m.url.split("/").pop() || m.id })) }],
      values: {},
      onSubmit: (v) => {
        const m = media.find((x) => x.id === v.mediaId);
        if (!m) return;
        editor.chain().focus().setImage({ src: m.url, alt: m.alt, ...({ caption: m.caption, credit: m.credit, mediaId: m.id } as object) }).run();
      },
    });

  const editSelected = () => {
    const sel = editor.state.selection;
    if (!(sel instanceof NodeSelection)) return;
    const node = sel.node;
    const attrs = node.attrs as Record<string, string>;
    switch (node.type.name) {
      case "affiliateBlock":
        return insertAffiliate(attrs);
      case "productBlock":
        return open({
          title: "Produto digital",
          fields: [{ name: "slug", label: "Produto", type: "select", options: products.map((p) => ({ value: p.slug, label: p.title })) }],
          values: attrs,
          onSubmit: (v) => editor.chain().focus().updateAttributes("productBlock", { slug: v.slug, title: products.find((p) => p.slug === v.slug)?.title ?? v.slug }).run(),
        });
      case "relatedTool":
        return open({
          title: "Ferramenta relacionada",
          fields: [{ name: "tool", label: "Ferramenta", type: "select", options: toolKeys.map((k) => ({ value: k, label: k })) }],
          values: attrs,
          onSubmit: (v) => editor.chain().focus().updateAttributes("relatedTool", v).run(),
        });
      case "image":
        return open({
          title: "Imagem",
          fields: [
            { name: "alt", label: "Texto alternativo", required: true },
            { name: "caption", label: "Legenda" },
            { name: "credit", label: "Crédito" },
          ],
          values: { alt: attrs.alt ?? "", caption: attrs.caption ?? "", credit: attrs.credit ?? "" },
          onSubmit: (v) => editor.chain().focus().updateAttributes("image", v).run(),
        });
      case "sourceRef":
        return open({
          title: "Referência de fonte",
          fields: [{ name: "label", label: "Etiqueta (ex.: 1)" }, { name: "url", label: "URL da fonte", type: "url", required: true }],
          values: attrs,
          onSubmit: (v) => editor.chain().focus().updateAttributes("sourceRef", v).run(),
        });
    }
  };

  const s = state ?? { bold: false, italic: false, h2: false, h3: false, bullet: false, ordered: false, quote: false, link: false, table: false, selectedAtom: null, inFaqItem: false };
  return (
    <div className="border border-border bg-white">
      <div role="toolbar" aria-label="Formatação" className="sticky top-0 z-10 flex flex-wrap gap-0.5 border-b border-border bg-white p-1">
        <ToolbarButton label="Negrito" active={s.bold} onClick={() => editor.chain().focus().toggleBold().run()}><Bold className="size-4" /></ToolbarButton>
        <ToolbarButton label="Itálico" active={s.italic} onClick={() => editor.chain().focus().toggleItalic().run()}><Italic className="size-4" /></ToolbarButton>
        <ToolbarButton label="Título H2" active={s.h2} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}><Heading2 className="size-4" /></ToolbarButton>
        <ToolbarButton label="Subtítulo H3" active={s.h3} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}><Heading3 className="size-4" /></ToolbarButton>
        <ToolbarButton label="Lista" active={s.bullet} onClick={() => editor.chain().focus().toggleBulletList().run()}><List className="size-4" /></ToolbarButton>
        <ToolbarButton label="Lista numerada" active={s.ordered} onClick={() => editor.chain().focus().toggleOrderedList().run()}><ListOrdered className="size-4" /></ToolbarButton>
        <ToolbarButton label="Citação" active={s.quote} onClick={() => editor.chain().focus().toggleBlockquote().run()}><Quote className="size-4" /></ToolbarButton>
        <ToolbarButton label="Link" active={s.link} onClick={() => linkDialog(editor)}><Link2 className="size-4" /></ToolbarButton>
        <ToolbarButton label="Separador" onClick={() => editor.chain().focus().setHorizontalRule().run()}><Minus className="size-4" /></ToolbarButton>
        <span className="mx-1 w-px bg-border" aria-hidden />
        <ToolbarButton label="Tabela" active={s.table} onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}><TableIcon className="size-4" /></ToolbarButton>
        <ToolbarButton label="Imagem" onClick={insertImage}><ImageIcon className="size-4" /></ToolbarButton>
        <ToolbarButton label="Destaque (callout)" onClick={() => editor.chain().focus().wrapIn("callout").run()}><Info className="size-4" /></ToolbarButton>
        <ToolbarButton label="Bloco de afiliado" onClick={() => insertAffiliate()}><ShoppingCart className="size-4" /></ToolbarButton>
        <ToolbarButton
          label="Produto digital"
          onClick={() =>
            open({
              title: "Produto digital",
              fields: [{ name: "slug", label: "Produto", type: "select", required: true, options: products.map((p) => ({ value: p.slug, label: p.title })) }],
              values: {},
              onSubmit: (v) =>
                editor.chain().focus().insertContent({ type: "productBlock", attrs: { slug: v.slug, title: products.find((p) => p.slug === v.slug)?.title ?? v.slug } }).run(),
            })
          }
        >
          <Package className="size-4" />
        </ToolbarButton>
        <ToolbarButton
          label="Ferramenta relacionada"
          onClick={() =>
            open({
              title: "Ferramenta relacionada",
              fields: [{ name: "tool", label: "Ferramenta", type: "select", required: true, options: toolKeys.map((k) => ({ value: k, label: k })) }],
              values: {},
              onSubmit: (v) => editor.chain().focus().insertContent({ type: "relatedTool", attrs: { tool: v.tool } }).run(),
            })
          }
        >
          <Wrench className="size-4" />
        </ToolbarButton>
        <ToolbarButton
          label="Perguntas frequentes"
          onClick={() =>
            open({
              title: "Pergunta frequente",
              fields: [{ name: "question", label: "Pergunta", required: true }],
              values: {},
              onSubmit: (v) =>
                editor.chain().focus().insertContent({ type: "faq", content: [{ type: "faqItem", attrs: { question: v.question }, content: [{ type: "paragraph" }] }] }).run(),
            })
          }
        >
          <HelpCircle className="size-4" />
        </ToolbarButton>
        <ToolbarButton
          label="Referência de fonte"
          onClick={() =>
            open({
              title: "Referência de fonte",
              fields: [{ name: "label", label: "Etiqueta (ex.: 1)", required: true }, { name: "url", label: "URL da fonte", type: "url", required: true }],
              values: {},
              onSubmit: (v) => editor.chain().focus().insertContent({ type: "sourceRef", attrs: v }).run(),
            })
          }
        >
          <BookMarked className="size-4" />
        </ToolbarButton>
        {(s.selectedAtom || s.inFaqItem) && (
          <>
            <span className="mx-1 w-px bg-border" aria-hidden />
            {s.selectedAtom && <ToolbarButton label="Editar bloco selecionado" onClick={editSelected}><Pencil className="size-4" /></ToolbarButton>}
            {s.inFaqItem && (
              <button type="button" className="px-2 text-xs hover:bg-ivory" onClick={() =>
                open({
                  title: "Pergunta frequente",
                  fields: [{ name: "question", label: "Pergunta", required: true }],
                  values: { question: editor.getAttributes("faqItem").question ?? "" },
                  onSubmit: (v) => editor.chain().focus().updateAttributes("faqItem", v).run(),
                })
              }>Editar pergunta</button>
            )}
          </>
        )}
        {s.table && (
          <>
            <button type="button" className="px-2 text-xs hover:bg-ivory" onClick={() => editor.chain().focus().addRowAfter().run()}>+ linha</button>
            <button type="button" className="px-2 text-xs hover:bg-ivory" onClick={() => editor.chain().focus().addColumnAfter().run()}>+ coluna</button>
            <button type="button" className="px-2 text-xs hover:bg-ivory" onClick={() => editor.chain().focus().deleteRow().run()}>− linha</button>
            <button type="button" className="px-2 text-xs hover:bg-ivory" onClick={() => editor.chain().focus().deleteColumn().run()}>− coluna</button>
            <button type="button" className="px-2 text-xs hover:bg-ivory" onClick={() => editor.chain().focus().deleteTable().run()}>apagar tabela</button>
          </>
        )}
        <span className="ml-auto flex">
          <ToolbarButton label="Desfazer" onClick={() => editor.chain().focus().undo().run()}><Undo2 className="size-4" /></ToolbarButton>
          <ToolbarButton label="Refazer" onClick={() => editor.chain().focus().redo().run()}><Redo2 className="size-4" /></ToolbarButton>
        </span>
      </div>
      <EditorContent editor={editor} />
      <FormDialog state={dialog} onClose={() => setDialog(null)} />
    </div>
  );
}
