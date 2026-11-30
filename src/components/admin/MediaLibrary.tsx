"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createAdminBrowserClient } from "@/lib/supabase/browser";
import { createMedia, deleteMedia, updateMedia } from "@/app/admin/(panel)/media/actions";

const MIME_EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" };
const MAX_BYTES = 10 * 1024 * 1024;

interface Item {
  id: string;
  url: string;
  storage_path: string;
  mime_type: string;
  width: number;
  height: number;
  bytes: number;
  alt_pt: string;
  alt_en: string;
  caption_pt: string | null;
  caption_en: string | null;
  credit: string | null;
  license: string;
  copyright_owner: string;
  source_url: string | null;
}

type Meta = { altPt: string; altEn: string; captionPt: string; captionEn: string; credit: string; license: string; copyrightOwner: string; sourceUrl: string };
const emptyMeta: Meta = { altPt: "", altEn: "", captionPt: "", captionEn: "", credit: "", license: "", copyrightOwner: "", sourceUrl: "" };

function MetaFields({ meta, onChange }: { meta: Meta; onChange: (m: Meta) => void }) {
  const field = (key: keyof Meta, label: string, required = false) => (
    <div>
      <label className="field-label" htmlFor={`meta-${key}`}>{label}{required && " *"}</label>
      <input id={`meta-${key}`} className="field-input" required={required} value={meta[key]} onChange={(e) => onChange({ ...meta, [key]: e.target.value })} />
    </div>
  );
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {field("altPt", "Texto alternativo (PT)", true)}
      {field("altEn", "Texto alternativo (EN)", true)}
      {field("captionPt", "Legenda (PT)")}
      {field("captionEn", "Legenda (EN)")}
      {field("credit", "Crédito (ex.: Foto: Nome)")}
      {field("license", "Licença (ex.: própria, CC BY 4.0, autorização escrita)", true)}
      {field("copyrightOwner", "Titular dos direitos", true)}
      {field("sourceUrl", "URL de origem (opcional)")}
    </div>
  );
}

async function readDimensions(file: File): Promise<{ width: number; height: number }> {
  const bitmap = await createImageBitmap(file);
  const dims = { width: bitmap.width, height: bitmap.height };
  bitmap.close();
  return dims;
}

function formatBytes(n: number) {
  return n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`;
}

export function MediaLibrary({ items }: { items: Item[] }) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [meta, setMeta] = useState<Meta>(emptyMeta);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Item | null>(null);
  const [editMeta, setEditMeta] = useState<Meta>(emptyMeta);
  const [pending, startTransition] = useTransition();

  function pick(f: File | null) {
    setError(null);
    if (!f) return setFile(null);
    if (!MIME_EXT[f.type]) return setError("Formato não suportado. Use JPEG, PNG, WebP ou AVIF.");
    if (f.size > MAX_BYTES) return setError("Ficheiro demasiado grande (máximo 10 MB).");
    setFile(f);
  }

  function upload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    startTransition(async () => {
      setError(null);
      try {
        const { width, height } = await readDimensions(file);
        const now = new Date();
        const path = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}/${crypto.randomUUID()}.${MIME_EXT[file.type]}`;
        const supabase = createAdminBrowserClient();
        const { error: upErr } = await supabase.storage.from("media").upload(path, file, { contentType: file.type, cacheControl: "31536000", upsert: false });
        if (upErr) return setError("Falha no envio. Verifique a sessão (MFA) e tente novamente.");
        const r = await createMedia({ ...meta, storagePath: path, mimeType: file.type, width, height, bytes: file.size });
        if (!r.ok) return setError(r.error);
        setFile(null);
        setMeta(emptyMeta);
        (e.target as HTMLFormElement).reset();
        router.refresh();
      } catch {
        setError("Não foi possível ler a imagem.");
      }
    });
  }

  return (
    <div className="space-y-6">
      <form onSubmit={upload} className="space-y-4 border border-border bg-white p-5">
        <h2 className="font-sans text-sm font-semibold">Enviar imagem</h2>
        <div>
          <label className="field-label" htmlFor="file">Ficheiro (JPEG, PNG, WebP ou AVIF, até 10 MB)</label>
          <input id="file" type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(e) => pick(e.target.files?.[0] ?? null)} />
        </div>
        <MetaFields meta={meta} onChange={setMeta} />
        <p className="text-xs text-muted">Não copie fotografias de outros sites. Registe a licença e o titular dos direitos de cada imagem.</p>
        {error && <p role="alert" className="field-error">{error}</p>}
        <button type="submit" className="btn btn-primary" disabled={!file || pending}>{pending ? "A enviar…" : "Enviar"}</button>
      </form>

      {items.length === 0 ? (
        <p className="text-muted">Ainda não há imagens.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {items.map((m) => (
            <li key={m.id} className="border border-border bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnails */}
              <img src={m.url} alt={m.alt_pt} loading="lazy" className="aspect-[3/2] w-full object-cover" />
              <div className="space-y-1 p-3 text-xs">
                <p className="line-clamp-2 text-sm">{m.alt_pt}</p>
                <p className="text-muted">{m.width}×{m.height} · {formatBytes(m.bytes)} · {m.mime_type.replace("image/", "")}</p>
                <p className="text-muted">© {m.copyright_owner} · {m.license}</p>
                <div className="flex gap-3 pt-1">
                  <button type="button" className="link" onClick={() => { setEditing(m); setEditMeta({ altPt: m.alt_pt, altEn: m.alt_en, captionPt: m.caption_pt ?? "", captionEn: m.caption_en ?? "", credit: m.credit ?? "", license: m.license, copyrightOwner: m.copyright_owner, sourceUrl: m.source_url ?? "" }); }}>Editar</button>
                  <button type="button" className="link" onClick={() => navigator.clipboard?.writeText(m.url)}>Copiar URL</button>
                  <button type="button" className="text-[#a3362a] underline" onClick={() => confirm("Apagar esta imagem definitivamente?") && startTransition(async () => {
                    const r = await deleteMedia(m.id);
                    if (!r.ok) alert(r.error);
                    router.refresh();
                  })}>Apagar</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <form
          className="fixed inset-x-0 bottom-0 z-20 max-h-[80dvh] space-y-4 overflow-y-auto border-t border-border bg-white p-5 shadow-lg md:left-60"
          onSubmit={(e) => {
            e.preventDefault();
            startTransition(async () => {
              const r = await updateMedia(editing.id, editMeta);
              if (!r.ok) return setError(r.error);
              setEditing(null);
              router.refresh();
            });
          }}
        >
          <h2 className="font-sans text-sm font-semibold">Editar metadados</h2>
          <MetaFields meta={editMeta} onChange={setEditMeta} />
          <div className="flex gap-2">
            <button type="submit" className="btn btn-primary" disabled={pending}>Guardar</button>
            <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>Cancelar</button>
          </div>
        </form>
      )}
    </div>
  );
}
