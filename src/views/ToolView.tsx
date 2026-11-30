import Link from "next/link";
import { siteConfig } from "@/config/site";
import type { Lang } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { href, type ToolKey } from "@/i18n/routes";
import { tools } from "@/content/tools";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { ToolApp } from "@/components/tools/ToolApp";
import { absoluteUrl } from "@/lib/seo/metadata";
import { AdSlot } from "@/components/ads/AdSlot";
import { getProductsForTool } from "@/lib/content/catalog";
import { activeCategories } from "@/lib/content/articles";

/** Contextual, clearly optional product suggestion. Never gates the free tool. */
async function ToolProductRecommendation({ lang, toolKey }: { lang: Lang; toolKey: ToolKey }) {
  const t = getDictionary(lang);
  const products = await getProductsForTool(lang, toolKey, 1);
  const p = products[0];
  if (!p) return null;
  return (
    <aside className="no-print mt-16 border border-border bg-white p-6">
      <p className="eyebrow">{t.shop.recommended}</p>
      <Link className="mt-2 block font-display text-2xl hover:text-olive-text" href={href(lang, { kind: "product", slug: p.slug })}>{p.title}</Link>
      <p className="mt-2 text-sm text-muted">{p.excerpt}</p>
      <p className="mt-2 text-xs text-muted">{t.shop.recommendedNote}</p>
    </aside>
  );
}
import type { AdContext } from "@/components/ads/ThirdPartyScripts";

export function ToolView({ lang, toolKey, ad = null }: { lang: Lang; toolKey: ToolKey; ad?: AdContext | null }) {
  const t = getDictionary(lang);
  const tool = tools[toolKey];
  const copy = tool.copy[lang];
  const url = href(lang, { kind: "tool", key: toolKey });
  return (
    <div className="mx-auto max-w-page px-5 py-12 md:px-8 md:py-16">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: copy.title,
          description: copy.metaDescription,
          url: absoluteUrl(url),
          applicationCategory: "LifestyleApplication",
          operatingSystem: "Any",
          inLanguage: lang === "pt" ? "pt-PT" : "en",
          isAccessibleForFree: true,
          offers: { "@type": "Offer", price: "0", priceCurrency: siteConfig.defaultCurrency },
        }}
      />
      <div className="no-print">
        <Breadcrumbs lang={lang} items={[
          { label: siteConfig.brandName, href: href(lang, { kind: "home" }) },
          { label: t.nav.tools, href: href(lang, { kind: "hub", key: "tools" }) },
          { label: copy.shortTitle, href: url },
        ]} />
      </div>
      <header className="mt-8 max-w-3xl">
        <h1 className="text-display-lg">{copy.title}</h1>
        <p className="mt-5 text-lg leading-relaxed text-muted">{copy.intro}</p>
        <p className="no-print mt-3 text-sm text-muted">{t.tools.privacyNote}</p>
      </header>

      <section className="mt-10" aria-label={copy.shortTitle}>
        <ToolApp toolKey={toolKey} lang={lang} />
      </section>

      {/* Below the whole tool, never between inputs, controls or results. */}
      <AdSlot placement="belowToolResults" ad={ad} lang={lang} />

      <div className="no-print mt-20 grid gap-12 border-t border-charcoal pt-10 lg:grid-cols-2">
        <section>
          <h2 className="text-display-md">{t.tools.howItWorks}</h2>
          <ol className="mt-6 list-decimal space-y-3 pl-5 leading-relaxed">
            {copy.howItWorks.map((s, i) => <li key={i}>{s}</li>)}
          </ol>
        </section>
        <section>
          <h2 className="text-display-md">{t.tools.assumptions}</h2>
          <ul className="mt-6 list-disc space-y-3 pl-5 leading-relaxed text-muted">
            {copy.assumptions.map((s, i) => <li key={i}>{s}</li>)}
          </ul>
          <p className="mt-6 text-sm">
            <Link className="link" href={href(lang, { kind: "page", key: "toolMethodology" })}>{t.tools.methodologyLink}</Link>
          </p>
        </section>
      </div>

      <AdSlot placement="belowToolExplanation" ad={ad} lang={lang} />

      <ToolProductRecommendation lang={lang} toolKey={toolKey} />

      <section className="no-print mt-16">
        <h2 className="eyebrow">{t.tools.relatedReading}</h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {tool.relatedCategories.filter((k) => activeCategories(lang).includes(k)).map((k) => (
            <li key={k}><Link className="inline-block border border-border px-4 py-2 text-sm hover:border-charcoal" href={href(lang, { kind: "category", key: k })}>{t.nav[k]}</Link></li>
          ))}
          <li><Link className="inline-block border border-border px-4 py-2 text-sm hover:border-charcoal" href={href(lang, { kind: "hub", key: "tools" })}>{t.nav.tools}</Link></li>
        </ul>
      </section>
    </div>
  );
}
