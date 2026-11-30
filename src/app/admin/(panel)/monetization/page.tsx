import Link from "next/link";
import { requireAdmin } from "@/lib/auth/dal";
import { parseSettings, PUBLISHER_ID, adsTxt } from "@/lib/settings/schema";
import { staticPages } from "@/content/pages";
import { Card, PageHeader } from "@/components/admin/ui";

export const instant = false;

type Item = { label: string; status: "ok" | "todo" | "manual"; detail: string; link?: string };

const icon = { ok: "✓", todo: "✕", manual: "?" } as const;
const color = { ok: "text-[#3a4a2c]", todo: "text-[#a3362a]", manual: "text-charcoal" } as const;

export default async function MonetizationPage() {
  const { supabase } = await requireAdmin();
  const [{ data: row }, published, publishedPt, publishedEn] = await Promise.all([
    supabase.from("site_settings").select("data").eq("id", 1).maybeSingle(),
    supabase.from("articles").select("id", { count: "exact", head: true }).eq("status", "published").eq("noindex", false),
    supabase.from("articles").select("id", { count: "exact", head: true }).eq("status", "published").eq("lang", "pt"),
    supabase.from("articles").select("id", { count: "exact", head: true }).eq("status", "published").eq("lang", "en"),
  ]);
  const s = parseSettings(row?.data);
  const legalDrafts = (["privacy", "cookies", "about", "contact", "affiliateDisclosure", "terms"] as const).filter((k) => staticPages[k].requiresOwnerReview);

  const items: Item[] = [
    { label: "Conteúdo original publicado", status: (published.count ?? 0) > 0 ? "manual" : "todo", detail: `${published.count ?? 0} artigos indexáveis publicados (PT ${publishedPt.count ?? 0} · EN ${publishedEn.count ?? 0}). A Google não publica um número mínimo; o que conta é conteúdo original e útil.` },
    { label: "Navegação funcional", status: "ok", detail: "Menu, rodapé, breadcrumbs e pesquisa estão implementados e testados automaticamente." },
    { label: "Páginas legais revistas", status: legalDrafts.length ? "todo" : "ok", detail: legalDrafts.length ? `Ainda em rascunho para revisão: ${legalDrafts.join(", ")}. Edite o texto em src/content/pages.ts ou peça-me a revisão com os seus dados reais.` : "Revistas." },
    { label: "Identificação legal e contacto", status: s.legal.operatorName && s.legal.email ? "ok" : "todo", detail: "Definições → Identificação legal (nome e email reais).", link: "/admin/settings" },
    { label: "Verificação do domínio (Search Console)", status: s.verification.google ? "ok" : "todo", detail: "Definições → Google Search Console.", link: "/admin/settings" },
    { label: "ID de editor e ads.txt", status: PUBLISHER_ID.test(s.ads.publisherId) ? "ok" : "todo", detail: adsTxt(s) ? `ads.txt publicado: ${adsTxt(s).split("\n")[0]}` : "Sem ID de editor: o /ads.txt devolve 404 (nada é inventado).", link: "/admin/settings" },
    { label: "Gestão de consentimento (CMP certificada)", status: s.consent.cmp === "google" ? "manual" : "todo", detail: "Selecionada a CMP da Google. Confirme na conta AdSense → Privacidade e mensagens que a mensagem RGPD está criada e publicada para este site." },
    { label: "Usabilidade em dispositivos móveis", status: "manual", detail: "Testes automáticos em mobile passam. Confirme no PageSpeed Insights / Search Console com o domínio real." },
    { label: "Conformidade com as políticas do programa", status: "manual", detail: "Rever as políticas do Programa AdSense e da Google Publisher antes de pedir aprovação. Sem incentivos a cliques, sem anúncios junto de botões." },
    { label: "Publicidade ativada", status: s.ads.enabled ? "ok" : "manual", detail: s.ads.enabled ? "Ativa." : "Desativada — o site funciona normalmente. Ative só depois da aprovação." },
  ];

  return (
    <>
      <PageHeader title="Prontidão para AdSense" description="Lista de verificação. Não garante aprovação: a decisão é sempre da Google." />
      <Card>
        <ul className="divide-y divide-border">
          {items.map((i) => (
            <li key={i.label} className="flex gap-3 py-3 text-sm">
              <span aria-hidden className={`w-4 font-bold ${color[i.status]}`}>{icon[i.status]}</span>
              <div>
                <p className="font-medium">{i.label} <span className="sr-only">({i.status === "ok" ? "concluído" : i.status === "todo" ? "por fazer" : "verificação manual"})</span></p>
                <p className="text-muted">{i.detail} {i.link && <Link className="link" href={i.link}>Abrir</Link>}</p>
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
