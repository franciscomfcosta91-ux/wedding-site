"use client";

import { useState, useTransition } from "react";
import { adPageTypes, adPlacements, searchCrawlers, trainingCrawlers, type SiteSettings } from "@/lib/settings/schema";
import { toolKeys } from "@/i18n/routes";
import { saveSettings } from "@/app/admin/(panel)/settings/actions";

const placementLabels: Record<string, string> = {
  afterIntro: "Depois da introdução do artigo",
  betweenSections: "Entre secções do artigo",
  endOfArticle: "No fim do artigo",
  betweenRelated: "Entre artigos relacionados",
  categoryArchive: "Nas listagens de categoria",
  sidebar: "Barra lateral (desktop)",
  belowToolExplanation: "Abaixo da explicação das ferramentas",
  belowToolResults: "Abaixo dos resultados das ferramentas",
};
const pageTypeLabels: Record<string, string> = { home: "Página inicial", category: "Categorias", article: "Artigos", tool: "Ferramentas", toolsHub: "Lista de ferramentas", product: "Produtos", shop: "Loja" };

function Section({ title, children, note }: { title: string; children: React.ReactNode; note?: string }) {
  return (
    <fieldset className="border border-border bg-white p-5">
      <legend className="px-2 font-display text-xl">{title}</legend>
      {note && <p className="mb-3 text-xs text-muted">{note}</p>}
      <div className="grid gap-3 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

export function SettingsForm({ initial }: { initial: SiteSettings }) {
  const [s, setS] = useState(initial);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  const patch = <K extends keyof SiteSettings>(k: K, v: Partial<SiteSettings[K]>) => setS((p) => ({ ...p, [k]: { ...p[k], ...v } }));
  const text = (id: string, label: string, value: string, onChange: (v: string) => void, hint?: string) => (
    <div>
      <label className="field-label" htmlFor={id}>{label}</label>
      <input id={id} className="field-input" value={value} onChange={(e) => onChange(e.target.value)} />
      {hint && <p className="field-hint">{hint}</p>}
    </div>
  );
  const check = (id: string, label: string, checked: boolean, onChange: (v: boolean) => void) => (
    <label key={id} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} /> {label}</label>
  );

  return (
    <form
      className="max-w-4xl space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await saveSettings(s);
          setMsg(r.ok ? { ok: true, text: "Definições guardadas. O site atualiza em poucos segundos." } : { ok: false, text: r.error });
        });
      }}
    >
      <Section title="Publicidade (Google AdSense)" note="O site funciona sem publicidade. Os anúncios só são carregados com a opção ativa e um ID de editor válido. Nunca aparecem no painel, páginas legais, erros, pré-visualizações ou páginas vazias.">
        {check("ads-enabled", "Ativar publicidade", s.ads.enabled, (v) => patch("ads", { enabled: v }))}
        {check("ads-auto", "Anúncios automáticos (Auto Ads)", s.ads.autoAds, (v) => patch("ads", { autoAds: v }))}
        {text("publisherId", "ID de editor", s.ads.publisherId, (v) => patch("ads", { publisherId: v.trim() }), "Formato pub-0000000000000000 (do painel AdSense). Usado também no ads.txt.")}
        <div className="sm:col-span-2">
          <p className="field-label">Posições manuais (ID do bloco de anúncio)</p>
          <div className="grid gap-2">
            {adPlacements.map((p) => (
              <div key={p} className="grid items-center gap-2 sm:grid-cols-[1fr_10rem]">
                {check(`pl-${p}`, placementLabels[p], s.ads.placements[p], (v) => patch("ads", { placements: { ...s.ads.placements, [p]: v } }))}
                <input aria-label={`ID do bloco: ${placementLabels[p]}`} className="field-input" placeholder="ID do bloco" value={s.ads.slots[p]} onChange={(e) => patch("ads", { slots: { ...s.ads.slots, [p]: e.target.value.trim() } })} />
              </div>
            ))}
          </div>
        </div>
        <div>
          <p className="field-label">Tipos de página com publicidade</p>
          {adPageTypes.map((p) => check(`pt-${p}`, pageTypeLabels[p], s.ads.pageTypes[p], (v) => patch("ads", { pageTypes: { ...s.ads.pageTypes, [p]: v } })))}
        </div>
        <div>
          <p className="field-label">Ferramentas sem publicidade</p>
          {toolKeys.map((k) => check(`tool-${k}`, k, s.ads.disabledTools.includes(k), (v) => patch("ads", { disabledTools: v ? [...s.ads.disabledTools, k] : s.ads.disabledTools.filter((x) => x !== k) })))}
        </div>
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor="excluded">Caminhos excluídos (um por linha, ex.: /pt/lua-de-mel)</label>
          <textarea id="excluded" className="field-input min-h-20 font-mono text-sm" value={s.ads.excludedPaths.join("\n")} onChange={(e) => patch("ads", { excludedPaths: e.target.value.split("\n").map((l) => l.trim()).filter(Boolean) })} />
        </div>
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor="adstxt">Linhas adicionais do ads.txt (opcional)</label>
          <textarea id="adstxt" className="field-input min-h-16 font-mono text-sm" value={s.ads.adsTxtExtraLines} onChange={(e) => patch("ads", { adsTxtExtraLines: e.target.value })} />
          <p className="field-hint">A linha do AdSense é gerada automaticamente a partir do ID de editor. Linhas com formato inválido são ignoradas.</p>
        </div>
      </Section>

      <Section title="Consentimento de cookies" note="Para servir anúncios no EEE, Reino Unido e Suíça, a Google exige uma CMP certificada. A opção recomendada é a CMP da Google (Privacidade e mensagens), configurada na sua conta AdSense. Os scripts de publicidade e analítica arrancam com o consentimento recusado nessas regiões até haver escolha.">
        <div>
          <label className="field-label" htmlFor="cmp">Plataforma de consentimento</label>
          <select id="cmp" className="field-input" value={s.consent.cmp} onChange={(e) => patch("consent", { cmp: e.target.value as "google" | "none" })}>
            <option value="google">CMP da Google (Privacidade e mensagens)</option>
            <option value="none">Nenhuma (apenas se não houver publicidade nem analítica)</option>
          </select>
        </div>
      </Section>

      <Section title="Analítica e verificações">
        {text("ga4", "Google Analytics 4 (ID de medição)", s.analytics.ga4Id, (v) => patch("analytics", { ga4Id: v.trim() }), "Formato G-XXXXXXX. Vazio = sem analítica.")}
        {text("gsc", "Google Search Console (código de verificação)", s.verification.google, (v) => patch("verification", { google: v.trim() }))}
        {text("bing", "Bing Webmaster Tools (msvalidate.01)", s.verification.bing, (v) => patch("verification", { bing: v.trim() }))}
        {text("pinterest", "Pinterest (p:domain_verify)", s.verification.pinterest, (v) => patch("verification", { pinterest: v.trim() }))}
      </Section>

      <Section title="Crawlers de pesquisa com IA e de treino" note="Os crawlers de pesquisa (descoberta e citação) e os de treino de modelos são controlados separadamente. Permitir pesquisa não autoriza treino. Googlebot e Bingbot (pesquisa normal) estão sempre permitidos.">
        <div>
          <p className="field-label">Pesquisa / respostas (recomendado: permitir)</p>
          {searchCrawlers.map((c) => check(`s-${c}`, c, s.crawlers.allowSearch[c], (v) => patch("crawlers", { allowSearch: { ...s.crawlers.allowSearch, [c]: v } })))}
        </div>
        <div>
          <p className="field-label">Treino de modelos (por omissão: bloquear)</p>
          {trainingCrawlers.map((c) => check(`t-${c}`, c, s.crawlers.allowTraining[c], (v) => patch("crawlers", { allowTraining: { ...s.crawlers.allowTraining, [c]: v } })))}
        </div>
        {check("llms", "Publicar /llms.txt (convenção experimental)", s.crawlers.llmsTxt, (v) => patch("crawlers", { llmsTxt: v }))}
      </Section>

      <Section title="Identificação legal e autor" note="Mostrado nas páginas legais e de autor. Preencha apenas com dados reais — nada é inventado. Campos vazios aparecem como “a preencher”.">
        {text("operatorName", "Nome comercial / editor", s.legal.operatorName, (v) => patch("legal", { operatorName: v }))}
        {text("legalName", "Entidade legal", s.legal.legalName, (v) => patch("legal", { legalName: v }))}
        {text("taxId", "NIF / número de contribuinte (se aplicável)", s.legal.taxId, (v) => patch("legal", { taxId: v }))}
        {text("email", "Email de contacto", s.legal.email, (v) => patch("legal", { email: v.trim() }))}
        <div className="sm:col-span-2">{text("address", "Morada (se obrigatória)", s.legal.address, (v) => patch("legal", { address: v }))}</div>
        {text("authorName", "Nome do autor principal", s.legal.authorName, (v) => patch("legal", { authorName: v }))}
        <div />
        <div>
          <label className="field-label" htmlFor="bioPt">Experiência profissional real (PT)</label>
          <textarea id="bioPt" className="field-input min-h-28" value={s.legal.authorBioPt} onChange={(e) => patch("legal", { authorBioPt: e.target.value })} />
        </div>
        <div>
          <label className="field-label" htmlFor="bioEn">Professional experience (EN)</label>
          <textarea id="bioEn" className="field-input min-h-28" value={s.legal.authorBioEn} onChange={(e) => patch("legal", { authorBioEn: e.target.value })} />
        </div>
      </Section>

      <div className="sticky bottom-0 flex items-center gap-3 border-t border-border bg-[#f4f2ee] py-3">
        <button type="submit" className="btn btn-primary" disabled={pending}>{pending ? "A guardar…" : "Guardar definições"}</button>
        {msg && <span role="status" className={msg.ok ? "text-sm text-muted" : "field-error"}>{msg.text}</span>}
      </div>
    </form>
  );
}
