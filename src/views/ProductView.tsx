import Image from "next/image";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { siteConfig } from "@/config/site";
import type { Lang } from "@/i18n/config";
import { formatCurrency, getDictionary, interpolate } from "@/i18n";
import { href, toolKeys, type ToolKey } from "@/i18n/routes";
import { tools } from "@/content/tools";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { RichText } from "@/components/article/RichText";
import { JsonLd } from "@/components/seo/JsonLd";
import { validateCheckoutUrl, checkoutProviderLabel } from "@/lib/checkout";
import { getRelatedProducts, type Product } from "@/lib/content/catalog";
import { absoluteUrl } from "@/lib/seo/metadata";
import { productJsonLd } from "@/lib/seo/structured-data";

function List({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <section>
      <h2>{title}</h2>
      <ul>{items.map((i) => <li key={i}>{i}</li>)}</ul>
    </section>
  );
}

export async function ProductView({ lang, product }: { lang: Lang; product: Product }) {
  const t = getDictionary(lang);
  const buy = product.checkoutUrl ? validateCheckoutUrl(product.checkoutUrl) : undefined;
  const provider = checkoutProviderLabel(product.checkoutProvider);
  const url = href(lang, { kind: "product", slug: product.slug });
  const related = await getRelatedProducts(product.id);
  const relatedTools = product.relatedToolKeys.filter((k): k is ToolKey => (toolKeys as readonly string[]).includes(k));
  const price = product.suggestedPrice !== null && product.currency ? formatCurrency(lang, product.suggestedPrice, product.currency, product.suggestedPrice % 1 ? 2 : 0) : null;

  const buyButton = buy && (
    <a href={buy} rel="noopener" target="_blank" className="btn btn-primary">
      {interpolate(t.shop.buy, { provider })}
      <ExternalLink aria-hidden className="size-4" />
      <span className="sr-only">({t.common.externalLink})</span>
    </a>
  );

  return (
    <article className="mx-auto max-w-page px-5 py-14 md:px-8 md:py-20">
      {buy && <JsonLd data={productJsonLd(product, absoluteUrl(url), buy)} />}
      <Breadcrumbs lang={lang} items={[
        { label: siteConfig.brandName, href: href(lang, { kind: "home" }) },
        { label: t.nav.shop, href: href(lang, { kind: "hub", key: "shop" }) },
        { label: product.title, href: url },
      ]} />

      <div className="mt-8 grid gap-12 lg:grid-cols-[1.1fr_1fr]">
        <div>
          {product.cover && (
            <div className="relative aspect-[4/3] bg-sand">
              <Image src={product.cover.url} alt={product.cover.alt} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
            </div>
          )}
          {product.previews.length > 0 && (
            <section aria-label={t.shop.previews} className="mt-4 grid grid-cols-3 gap-3">
              {product.previews.map((p) => (
                <div key={p.url} className="relative aspect-[4/3] bg-sand">
                  <Image src={p.url} alt={p.alt} fill sizes="(min-width: 1024px) 16vw, 33vw" className="object-cover" />
                </div>
              ))}
            </section>
          )}
        </div>
        <div>
          {product.category && <p className="eyebrow">{t.shop.categories[product.category]}</p>}
          <h1 className="mt-3 text-display-lg">{product.title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-muted">{product.excerpt}</p>
          <dl className="mt-8 grid grid-cols-2 gap-4 border-y border-border py-5 text-sm">
            {price && (<div><dt className="text-muted">{t.shop.price}</dt><dd className="font-display text-3xl">{price}</dd></div>)}
            {product.fileFormat && (<div><dt className="text-muted">{t.shop.format}</dt><dd>{product.fileFormat}</dd></div>)}
            {product.supportedLanguages.length > 0 && (<div><dt className="text-muted">{t.shop.languages}</dt><dd className="uppercase">{product.supportedLanguages.join(" · ")}</dd></div>)}
          </dl>
          <div className="mt-6">{buyButton}</div>
          <p className="mt-3 text-xs leading-relaxed text-muted">{interpolate(t.shop.externalNote, { provider })}</p>
        </div>
      </div>

      <div className="prose-editorial mx-auto mt-16 max-w-content">
        <RichText doc={product.description} lang={lang} />
        <List title={t.shop.features} items={product.features} />
        <List title={t.shop.includedFiles} items={product.includedFiles} />
        <List title={t.shop.benefits} items={product.benefits} />
        {product.compatibility && (<section><h2>{t.shop.compatibility}</h2><p className="whitespace-pre-line">{product.compatibility}</p></section>)}
        {product.instructions && (<section><h2>{t.shop.instructions}</h2><p className="whitespace-pre-line">{product.instructions}</p></section>)}
        {product.faqs.length > 0 && (
          <section>
            <h2>{t.shop.faq}</h2>
            {product.faqs.map((f, i) => (
              <details key={i} className="border-b border-border py-3">
                <summary className="cursor-pointer font-medium">{f.question}</summary>
                <p className="mt-2 text-muted">{f.answer}</p>
              </details>
            ))}
          </section>
        )}
        {buyButton && <div className="not-prose pt-4">{buyButton}</div>}
        {relatedTools.length > 0 && (
          <section>
            <h2>{t.article.relatedTools}</h2>
            <ul>{relatedTools.map((k) => <li key={k}><Link href={href(lang, { kind: "tool", key: k })}>{tools[k].copy[lang].title}</Link></li>)}</ul>
          </section>
        )}
        <p className="text-sm"><Link href={href(lang, { kind: "page", key: "digitalProductsInfo" })}>{t.pages.digitalProductsInfo}</Link></p>
      </div>

      {related.length > 0 && (
        <section className="mx-auto mt-20 max-w-page">
          <h2 className="border-t border-charcoal pt-6 text-display-md">{t.shop.related}</h2>
          <ul className="mt-6 grid gap-6 sm:grid-cols-3">
            {related.map((p) => (
              <li key={p.id}><Link className="block border border-border bg-white p-5 hover:border-charcoal" href={href(lang, { kind: "product", slug: p.slug })}><span className="font-display text-xl">{p.title}</span></Link></li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
