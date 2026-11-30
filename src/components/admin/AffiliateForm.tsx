"use client";

import { useActionState } from "react";
import { siteConfig } from "@/config/site";
import { saveAffiliate, type AffiliateFormState } from "@/app/admin/(panel)/affiliates/actions";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any> | null;

export function AffiliateForm({ id, link, media }: { id: string | null; link: Row; media: Array<{ id: string; alt_pt: string }> }) {
  const [state, action, pending] = useActionState<AffiliateFormState, FormData>(saveAffiliate.bind(null, id), {});
  const v = (k: string) => (link?.[k] as string | null) ?? "";
  const input = (name: string, label: string, def: string, opts: { required?: boolean; type?: string; hint?: string } = {}) => (
    <div>
      <label className="field-label" htmlFor={name}>{label}{opts.required && " *"}</label>
      <input id={name} name={name} type={opts.type ?? "text"} required={opts.required} defaultValue={def} className="field-input" />
      {opts.hint && <p className="field-hint">{opts.hint}</p>}
    </div>
  );
  return (
    <form action={action} className="grid max-w-3xl gap-4 border border-border bg-white p-5 sm:grid-cols-2">
      {input("internalLabel", "Etiqueta interna", v("internal_label"), { required: true })}
      <div>
        <label className="field-label" htmlFor="provider">Fornecedor *</label>
        <select id="provider" name="provider" defaultValue={v("provider") || "amazon"} className="field-input">
          {siteConfig.affiliates.providers.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
        </select>
      </div>
      {input("itemName", "Nome do produto ou hotel", v("item_name"), { required: true })}
      {input("market", "Mercado (ex.: PT, UK, US, ES)", v("market"))}
      <div className="sm:col-span-2">{input("affiliateUrl", "URL de afiliado oficial", v("affiliate_url"), { required: true, type: "url", hint: "Gerado no painel do programa de afiliados. Tem de ser https e do domínio do fornecedor." })}</div>
      <div className="sm:col-span-2">{input("destinationUrl", "URL de destino (sem afiliação, para referência)", v("destination_url"), { type: "url" })}</div>
      <div>
        <label className="field-label" htmlFor="descriptionPt">Descrição (PT)</label>
        <textarea id="descriptionPt" name="descriptionPt" defaultValue={v("description_pt")} className="field-input min-h-20" />
      </div>
      <div>
        <label className="field-label" htmlFor="descriptionEn">Descrição (EN)</label>
        <textarea id="descriptionEn" name="descriptionEn" defaultValue={v("description_en")} className="field-input min-h-20" />
      </div>
      <div>
        <label className="field-label" htmlFor="lang">Idioma</label>
        <select id="lang" name="lang" defaultValue={v("lang")} className="field-input">
          <option value="">Ambos</option>
          <option value="pt">PT</option>
          <option value="en">EN</option>
        </select>
      </div>
      <div>
        <label className="field-label" htmlFor="imageId">Imagem autorizada (opcional)</label>
        <select id="imageId" name="imageId" defaultValue={v("image_id")} className="field-input">
          <option value="">—</option>
          {media.map((m) => <option key={m.id} value={m.id}>{m.alt_pt}</option>)}
        </select>
      </div>
      {input("imageLicense", "Licença da imagem", v("image_license"), { hint: "Não copie imagens da Amazon sem autorização expressa nos termos do programa." })}
      {input("lastCheckedAt", "Última verificação", v("last_checked_at") ? String(link!.last_checked_at).slice(0, 10) : "", { type: "date" })}
      <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" name="isActive" defaultChecked={link ? Boolean(link.is_active) : true} /> Ativo</label>
      {state.error && <p role="alert" className="field-error sm:col-span-2">{state.error}</p>}
      <div className="sm:col-span-2"><button type="submit" className="btn btn-primary" disabled={pending}>Guardar</button></div>
    </form>
  );
}
