import { siteConfig } from "@/config/site";
import type { Lang } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { href, type PageKey } from "@/i18n/routes";
import { staticPages } from "@/content/pages";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { getSiteSettings } from "@/lib/settings/get";

const IDENTITY_PAGES = new Set(["about", "contact", "privacy", "terms", "digitalProductsInfo", "cookies"]);

export async function StaticPageView({ lang, pageKey }: { lang: Lang; pageKey: Exclude<PageKey, "search"> }) {
  const { legal } = await getSiteSettings();
  const email = legal.email || siteConfig.contactEmail;
  const t = getDictionary(lang);
  const page = staticPages[pageKey];
  const copy = page.copy[lang];
  return (
    <article className="mx-auto max-w-content px-5 py-14 md:py-20">
      <Breadcrumbs lang={lang} items={[{ label: siteConfig.brandName, href: href(lang, { kind: "home" }) }, { label: t.pages[pageKey], href: href(lang, { kind: "page", key: pageKey }) }]} />
      <h1 className="mt-8 text-display-lg">{t.pages[pageKey]}</h1>
      <p className="mt-4 text-lg text-muted">{copy.description}</p>
      {page.requiresOwnerReview && (
        <p role="note" className="mt-8 border-l-2 border-[#a3362a] bg-white p-4 text-sm">{t.legal.reviewBanner}</p>
      )}
      <div className="prose-editorial mt-10">
        {copy.sections.map((s, i) => (
          <section key={i}>
            {s.heading && <h2>{s.heading}</h2>}
            {s.paragraphs.map((p, j) => <p key={j}>{p}</p>)}
          </section>
        ))}
        {IDENTITY_PAGES.has(pageKey) && (legal.operatorName || legal.legalName) && (
          <section>
            <h2>{lang === "pt" ? "Identificação" : "Who we are"}</h2>
            <p>
              {legal.operatorName}
              {legal.legalName && <><br />{legal.legalName}</>}
              {legal.taxId && <><br />{lang === "pt" ? "NIF" : "Tax ID"}: {legal.taxId}</>}
              {legal.address && <><br />{legal.address}</>}
            </p>
          </section>
        )}
        {pageKey === "contact" && (
          <p>
            {email ? (
              <a href={`mailto:${email}`}>{email}</a>
            ) : (
              <span className="text-muted">{lang === "pt" ? "[Email de contacto por configurar]" : "[Contact email not configured]"}</span>
            )}
          </p>
        )}
      </div>
    </article>
  );
}
